import sys
from swiplserver import PrologMQI, PrologError

prolog_file_path = "c:/Users/USER/Desktop/Учеба/Системы ИИ/lab1.pl"


def sort_characters(health_weight, damage_weight, speed_weight, luck_weight):
    recommendations = []

    with PrologMQI() as mqi:
        with mqi.create_thread() as prolog_thread:
            try:
                prolog_thread.query(f"consult('{prolog_file_path}')")

                characters = prolog_thread.query("character(Character).")

                for character_result in characters:
                    character = character_result['Character']

                    health_results = prolog_thread.query(f"base_health({character}, Health).")
                    health = health_results[0]['Health']

                    damage_results = prolog_thread.query(f"base_damage({character}, Damage).")
                    damage = damage_results[0]['Damage']

                    speed_results = prolog_thread.query(f"base_speed({character}, Speed).")
                    speed = speed_results[0]['Speed']

                    luck_results = prolog_thread.query(f"base_luck({character}, Luck).")
                    luck = luck_results[0]['Luck']

                    weighted_score = (health * health_weight +
                                      damage * damage_weight +
                                      speed * speed_weight +
                                      luck * luck_weight)

                    recommendations.append((weighted_score, character, health, damage, speed, luck))

            except PrologError as e:
                print(f"\nОшибка при чтении базы знаний: {e}")
                sys.exit(1)

    recommendations.sort(key=lambda x: x[0], reverse=True)
    return recommendations


def sort_items(health_weight, damage_weight, speed_weight, luck_weight):
    recommendations = []

    with PrologMQI() as mqi:
        with mqi.create_thread() as prolog_thread:
            try:
                prolog_thread.query(f"consult('{prolog_file_path}')")

                items = prolog_thread.query("item(Item).")

                for item_result in items:
                    item = item_result['Item']

                    total_effect = 0
                    item_effects = {'health': 0, 'damage': 0, 'speed': 0, 'luck': 0}

                    for stat, weight in [('health', health_weight),
                                         ('damage', damage_weight),
                                         ('speed', speed_weight),
                                         ('luck', luck_weight)]:
                        effect_results = prolog_thread.query(f"item_effect({item}, {stat}, Effect).")
                        if effect_results:
                            effect = effect_results[0]['Effect']
                            item_effects[stat] = effect
                            total_effect += effect * weight

                    recommendations.append((total_effect, item, item_effects['health'], item_effects['damage'],
                                            item_effects['speed'], item_effects['luck']))
            except PrologError as e:
                print(f"\nОшибка при чтении базы знаний: {e}")
                sys.exit(1)

    recommendations.sort(key=lambda x: x[0], reverse=True)

    return recommendations


def get_stat_weight(stat_name):
    while True:
        try:
            weight = float(input(f"{stat_name} (1-5): "))
            if 1 <= weight <= 5:
                return weight
            else:
                print("Некорректный ввод. Введите число от 1 до 5.")
        except ValueError:
            print("Некорректный ввод. Введите число от 1 до 5.")


user_name = input("Введите Ваше имя: ")
print(f"Здравствуйте, {user_name}!")

print("Пожалуйста, оцените важность показателей персонажа для Вас (1 - неважно, 5 - важно):")
health_weight = get_stat_weight("Здоровье")
damage_weight = get_stat_weight("Урон")
speed_weight = get_stat_weight("Скорость")
luck_weight = get_stat_weight("Удача")

character_recommendations = sort_characters(health_weight, damage_weight, speed_weight, luck_weight)
item_recommendations = sort_items(health_weight, damage_weight, speed_weight, luck_weight)

print("\nВот топ-3 персонажа на основе Ваших предпочтений:")
for idx, recommendation in enumerate(character_recommendations[:3], start=1):
    print(
        f"{idx}. {recommendation[1]} (Здоровье: {recommendation[2]:.2g}, Урон: {recommendation[3]:.2g}, "
        f"Скорость: {recommendation[4]:.2g}, Удача: {recommendation[5]:.2g}) "
        # f" | общий балл: {recommendation[0]:.2g}"
    )

print("\nВот топ-3 предмета для Вашего персонажа на основе Ваших предпочтений:")
for idx, recommendation in enumerate(item_recommendations[:3], start=1):
    effects_str = []

    if recommendation[2] != 0:
        effects_str.append(f"Эффект на Здоровье: {recommendation[2]:.2g}")
    if recommendation[3] != 0:
        effects_str.append(f"Эффект на Урон: {recommendation[3]:.2g}")
    if recommendation[4] != 0:
        effects_str.append(f"Эффект на Скорость: {recommendation[4]:.2g}")
    if recommendation[5] != 0:
        effects_str.append(f"Эффект на Удачу: {recommendation[5]:.2g}")

    effects_output = ', '.join(effects_str) if effects_str else "Данные по эффекту отсутствуют"

    print(f"{idx}. {recommendation[1]} ({effects_output}) "
          # f" | общий балл:  {recommendation[0]:.2g}"
          )
