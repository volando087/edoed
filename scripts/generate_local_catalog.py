import ast
import csv
import io
import json
import math
import re
import urllib.request
from collections import defaultdict
from pathlib import Path
from urllib.parse import quote


RECIPES_URL = (
    'https://huggingface.co/datasets/nutrientartcd/recipe-dataset/resolve/main/RAW_recipes.csv'
)
INTERACTIONS_URL = (
    'https://huggingface.co/datasets/nutrientartcd/recipe-dataset/resolve/main/RAW_interactions.csv'
)
OUTPUT_PATH = Path(__file__).resolve().parents[1] / 'public/data/recipes.catalog.json'
CATALOG_SIZE = 200
CANDIDATE_LIMIT = 900
MAX_CANDIDATES_PER_PRIMARY_MEAL = 220
MEAL_ORDER = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert']
FINAL_MEAL_TARGETS = {
    'Breakfast': 35,
    'Lunch': 45,
    'Dinner': 70,
    'Snack': 20,
    'Dessert': 30,
}
CUISINE_TAGS = {
    'Mexican': {'mexican'},
    'Italian': {'italian'},
    'American': {'american'},
    'Asian': {'asian', 'chinese', 'thai', 'japanese', 'korean', 'vietnamese'},
    'Indian': {'indian'},
    'Mediterranean': {'greek', 'mediterranean', 'middle-eastern', 'turkish'},
    'French': {'french'},
    'Spanish': {'spanish'},
}
MEAL_TAGS = {
    'Breakfast': {
        'breakfast',
        'brunch',
        'pancakes',
        'waffles',
        'egg',
        'eggs',
        'granola',
        'muffins',
        'breads',
        'oatmeal',
    },
    'Lunch': {
        'lunch',
        'salad',
        'sandwiches',
        'soups',
        'wraps',
        'lunchbox',
    },
    'Dinner': {
        'main-dish',
        'one-dish-meal',
        'meat',
        'poultry',
        'pasta',
        'casseroles',
        'stews',
        'chili',
        'dinner-party',
    },
    'Snack': {
        'appetizers',
        'snacks',
        'dips',
        'savory',
        'finger-food',
        'cocktail-party',
    },
    'Dessert': {
        'desserts',
        'cakes',
        'pies-and-tarts',
        'cookies-and-brownies',
        'ice-cream',
        'candy',
        'chocolate',
        'sweet',
    },
}
TITLE_KEYWORDS = {
    'Breakfast': ['breakfast', 'omelet', 'omelette', 'pancake', 'waffle', 'granola', 'toast'],
    'Lunch': ['salad', 'sandwich', 'wrap', 'soup', 'bowl'],
    'Dinner': ['pasta', 'chili', 'casserole', 'stew', 'roast', 'lasagna', 'skillet'],
    'Snack': ['dip', 'chips', 'bites', 'popcorn', 'cracker'],
    'Dessert': ['cake', 'cookie', 'brownie', 'pie', 'mousse', 'pudding', 'ice cream'],
}
PALETTE_BY_MEAL = {
    'Breakfast': ('#F4C76A', '#FFF6DE'),
    'Lunch': ('#83B96A', '#F0F7E9'),
    'Dinner': ('#B35A43', '#F8ECE6'),
    'Snack': ('#6E9AB8', '#EEF5FA'),
    'Dessert': ('#B67AC7', '#F7EEF9'),
}
PROTEIN_DV_GRAMS = 50
FAT_DV_GRAMS = 78
CARBS_DV_GRAMS = 275
PROTEIN_CALORIES_PER_GRAM = 4
CARBS_CALORIES_PER_GRAM = 4
FAT_CALORIES_PER_GRAM = 9
CALORIE_DENSITY_BY_MEAL = {
    'Breakfast': 170,
    'Lunch': 135,
    'Dinner': 175,
    'Snack': 210,
    'Dessert': 260,
}
LOW_DENSITY_HINTS = {
    'soup',
    'stew',
    'broth',
    'salad',
    'sangria',
    'smoothie',
    'juice',
    'drink',
    'cocktail',
    'tea',
    'lemonade',
}
MEDIUM_DENSITY_HINTS = {
    'dip',
    'salsa',
    'bowl',
    'oatmeal',
    'porridge',
}
HIGH_DENSITY_HINTS = {
    'cake',
    'cookie',
    'brownie',
    'pie',
    'tart',
    'fudge',
    'candy',
    'ice cream',
    'lasagna',
    'pizza',
    'pasta',
    'wings',
    'burger',
    'casserole',
    'sandwich',
    'bake',
}


def stream_csv_rows(url):
    request = urllib.request.Request(
        url,
        headers={
            'User-Agent': 'Mozilla/5.0',
            'Accept': 'text/csv,application/octet-stream;q=0.9,*/*;q=0.8',
        },
    )
    response = urllib.request.urlopen(request)
    wrapper = io.TextIOWrapper(response, encoding='utf-8', newline='')
    return csv.DictReader(wrapper)


def parse_python_list(value):
    if not value:
        return []
    try:
        parsed = ast.literal_eval(value)
    except (SyntaxError, ValueError):
        return []

    if isinstance(parsed, list):
        return parsed
    return []


def slugify(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def classify_meal_types(title, tags):
    title_lower = title.lower()
    tag_set = {tag.lower() for tag in tags}
    meal_types = []

    for meal_type in MEAL_ORDER:
        tag_matches = MEAL_TAGS[meal_type] & tag_set
        keyword_matches = any(keyword in title_lower for keyword in TITLE_KEYWORDS[meal_type])

        if tag_matches or keyword_matches:
            meal_types.append(meal_type)

    if not meal_types:
        meal_types.append('Dinner')

    return meal_types


def derive_cuisine(tags):
    tag_set = {tag.lower() for tag in tags}

    for cuisine, cuisine_tags in CUISINE_TAGS.items():
        if cuisine_tags & tag_set:
            return cuisine

    return 'Global'


def derive_difficulty(minutes, ingredient_count, step_count):
    complexity_score = minutes + ingredient_count * 4 + step_count * 3

    if complexity_score <= 75:
        return 'Easy'
    if complexity_score <= 145:
        return 'Medium'
    return 'Advanced'


def truncate(text, length):
    text = ' '.join(text.split())
    if len(text) <= length:
        return text
    return text[: length - 1].rstrip() + '...'


def build_summary(description, cuisine, meal_types, ingredient_count):
    normalized_description = ' '.join(description.split())
    if normalized_description:
        return truncate(normalized_description, 180)

    return (
        f'{cuisine} {meal_types[0].lower()} recipe with {ingredient_count} ingredients '
        f'and a practical home-cooking flow.'
    )


def wrap_title(title, max_chars):
    words = title.split()
    if not words:
        return ['Recipe']

    lines = []
    current_line = words[0]

    for word in words[1:]:
        next_line = f'{current_line} {word}'
        if len(next_line) <= max_chars:
            current_line = next_line
        else:
            lines.append(current_line)
            current_line = word

    lines.append(current_line)
    return lines


def escape_xml(text):
    return (
        text.replace('&', '&amp;')
        .replace('<', '&lt;')
        .replace('>', '&gt;')
        .replace('"', '&quot;')
        .replace("'", '&apos;')
    )


def build_image_data_uri(title, cuisine, meal_types):
    primary_meal = meal_types[0] if meal_types else 'Dinner'
    accent, soft = PALETTE_BY_MEAL.get(primary_meal, PALETTE_BY_MEAL['Dinner'])
    title_lines = wrap_title(title, 18)
    title_svg = ''.join(
        f'<text x="36" y="{112 + index * 38}" font-size="28" font-weight="700">{escape_xml(line)}</text>'
        for index, line in enumerate(title_lines[:2])
    )

    svg = f'''
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{soft}" />
      <stop offset="100%" stop-color="#FFFDFC" />
    </linearGradient>
  </defs>
  <rect width="1200" height="900" rx="48" fill="url(#bg)" />
  <circle cx="1030" cy="180" r="140" fill="{accent}" opacity="0.16" />
  <circle cx="160" cy="760" r="120" fill="{accent}" opacity="0.10" />
  <rect x="36" y="36" width="220" height="42" rx="21" fill="{accent}" opacity="0.9" />
  <text x="68" y="64" fill="#fffdf8" font-size="22" font-family="Arial, sans-serif">{escape_xml(primary_meal)}</text>
  <text x="36" y="220" fill="#2F2419" font-size="64" font-weight="700" font-family="Georgia, serif">{escape_xml(cuisine)}</text>
  {title_svg}
  <text x="36" y="812" fill="#6F5B46" font-size="24" font-family="Arial, sans-serif">Curated local catalog placeholder</text>
</svg>
'''.strip()

    return f'data:image/svg+xml;charset=UTF-8,{quote(svg)}'


def score_recipe(candidate):
    return (
        candidate['rating'],
        math.log1p(candidate['reviewCount']),
        candidate['proteinPer100Grams'],
        -candidate['totalTimeMinutes'],
        candidate['title'].lower(),
    )


def estimate_calorie_density(primary_meal, title, tags, ingredients):
    density = CALORIE_DENSITY_BY_MEAL.get(primary_meal, 170)
    context = ' '.join([title, *tags, *ingredients]).lower()

    if any(hint in context for hint in LOW_DENSITY_HINTS):
        return min(density, 95)

    if any(hint in context for hint in MEDIUM_DENSITY_HINTS):
        return min(density, 140)

    if any(hint in context for hint in HIGH_DENSITY_HINTS):
        return max(density, 220)

    return density


def estimate_serving_weight_grams(
    calories, protein_grams, fat_grams, carbs_grams, primary_meal, title, tags, ingredients
):
    density = estimate_calorie_density(primary_meal, title, tags, ingredients)
    macro_mass = protein_grams + fat_grams + carbs_grams
    calorie_based_weight = calories / density * 100 if density > 0 else 0
    minimum_weight = macro_mass + 24
    estimated_weight = max(calorie_based_weight, minimum_weight, 60)
    return round(estimated_weight, 1)


def per_100_grams(value, weight_grams):
    if weight_grams <= 0:
        return 0.0

    return round(value / weight_grams * 100, 1)


def build_macro_fields(nutrition, primary_meal, title, tags, ingredients):
    calories = float(nutrition[0]) if len(nutrition) > 0 else 0.0
    fat_pdv = float(nutrition[1]) if len(nutrition) > 1 else 0.0
    protein_pdv = float(nutrition[4]) if len(nutrition) > 4 else 0.0
    carbs_pdv = float(nutrition[6]) if len(nutrition) > 6 else 0.0

    protein_grams = round(protein_pdv / 100 * PROTEIN_DV_GRAMS, 1)
    fat_grams = round(fat_pdv / 100 * FAT_DV_GRAMS, 1)
    carbs_grams = round(carbs_pdv / 100 * CARBS_DV_GRAMS, 1)

    protein_calories = protein_grams * PROTEIN_CALORIES_PER_GRAM
    fat_calories = fat_grams * FAT_CALORIES_PER_GRAM
    carbs_calories = carbs_grams * CARBS_CALORIES_PER_GRAM
    macro_total = protein_calories + fat_calories + carbs_calories

    if macro_total <= 0:
        macro_share = {'protein': 0, 'fat': 0, 'carbs': 0}
    else:
        macro_share = {
            'protein': round(protein_calories / macro_total * 100, 1),
            'fat': round(fat_calories / macro_total * 100, 1),
            'carbs': round(carbs_calories / macro_total * 100, 1),
        }

    estimated_serving_weight = estimate_serving_weight_grams(
        calories, protein_grams, fat_grams, carbs_grams, primary_meal, title, tags, ingredients
    )

    return {
        'caloriesPerServing': round(calories, 1),
        'proteinPdv': round(protein_pdv, 1),
        'fatPdv': round(fat_pdv, 1),
        'carbsPdv': round(carbs_pdv, 1),
        'proteinPerServing': protein_grams,
        'fatPerServing': fat_grams,
        'carbsPerServing': carbs_grams,
        'estimatedServingWeightGrams': estimated_serving_weight,
        'caloriesPer100Grams': per_100_grams(calories, estimated_serving_weight),
        'proteinPer100Grams': per_100_grams(protein_grams, estimated_serving_weight),
        'fatPer100Grams': per_100_grams(fat_grams, estimated_serving_weight),
        'carbsPer100Grams': per_100_grams(carbs_grams, estimated_serving_weight),
        'macroCalorieShare': macro_share,
    }


def build_candidate_pool():
    candidates = []
    per_meal_counts = defaultdict(int)

    for row in stream_csv_rows(RECIPES_URL):
        recipe_id = int(row['id'])
        title = row['name'].strip()
        description = row['description'].strip()
        tags = parse_python_list(row['tags'])
        ingredients = parse_python_list(row['ingredients'])
        instructions = parse_python_list(row['steps'])
        nutrition = parse_python_list(row['nutrition'])

        if not title or len(ingredients) < 3 or len(instructions) < 3 or len(nutrition) < 5:
            continue

        minutes = int(row['minutes']) if row['minutes'] else 0
        meal_types = classify_meal_types(title, tags)
        primary_meal = meal_types[0]

        if per_meal_counts[primary_meal] >= MAX_CANDIDATES_PER_PRIMARY_MEAL:
            continue

        macro_fields = build_macro_fields(nutrition, primary_meal, title, tags, ingredients)

        candidate = {
            'id': recipe_id,
            'slug': slugify(f'{recipe_id}-{title}') or str(recipe_id),
            'title': title.title(),
            'description': ' '.join(description.split()),
            'cuisine': derive_cuisine(tags),
            'difficulty': derive_difficulty(minutes, len(ingredients), len(instructions)),
            'totalTimeMinutes': minutes,
            'prepTimeMinutes': minutes,
            'cookTimeMinutes': 0,
            'servings': None,
            'ingredients': ingredients,
            'instructions': instructions,
            'tags': [str(tag).replace('-', ' ').title() for tag in tags[:8]],
            'mealTypes': meal_types,
            'primaryMealType': primary_meal,
        }
        candidate.update(macro_fields)
        candidate['summary'] = build_summary(
            candidate['description'], candidate['cuisine'], candidate['mealTypes'], len(ingredients)
        )
        candidate['image'] = build_image_data_uri(
            candidate['title'], candidate['cuisine'], candidate['mealTypes']
        )

        candidates.append(candidate)
        per_meal_counts[primary_meal] += 1

        if len(candidates) >= CANDIDATE_LIMIT:
            break

    return candidates


def attach_ratings(candidates):
    recipe_ids = {candidate['id'] for candidate in candidates}
    rating_sums = defaultdict(float)
    rating_counts = defaultdict(int)

    for row in stream_csv_rows(INTERACTIONS_URL):
        recipe_id = int(row['recipe_id'])
        if recipe_id not in recipe_ids:
            continue

        rating = int(row['rating'] or 0)
        if rating <= 0:
            continue

        rating_sums[recipe_id] += rating
        rating_counts[recipe_id] += 1

    for candidate in candidates:
        review_count = rating_counts[candidate['id']]
        rating = rating_sums[candidate['id']] / review_count if review_count else 0.0
        candidate['reviewCount'] = review_count
        candidate['rating'] = round(rating, 2)

    return candidates


def select_final_catalog(candidates):
    rated_candidates = [candidate for candidate in candidates if candidate['reviewCount'] > 0]
    rated_candidates.sort(key=score_recipe, reverse=True)
    selected = []
    selected_ids = set()

    for meal_type, target in FINAL_MEAL_TARGETS.items():
        meal_candidates = [
            candidate
            for candidate in rated_candidates
            if candidate['primaryMealType'] == meal_type and candidate['id'] not in selected_ids
        ]

        for candidate in meal_candidates[:target]:
            selected.append(candidate)
            selected_ids.add(candidate['id'])

    if len(selected) < CATALOG_SIZE:
        for candidate in rated_candidates:
            if candidate['id'] in selected_ids:
                continue
            selected.append(candidate)
            selected_ids.add(candidate['id'])
            if len(selected) >= CATALOG_SIZE:
                break

    selected.sort(key=lambda recipe: recipe['title'].lower())
    return selected[:CATALOG_SIZE]


def main():
    candidates = build_candidate_pool()
    rated_candidates = attach_ratings(candidates)
    catalog = select_final_catalog(rated_candidates)

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding='utf-8')

    print(f'Generated catalog with {len(catalog)} recipes at {OUTPUT_PATH}')


if __name__ == '__main__':
    main()

