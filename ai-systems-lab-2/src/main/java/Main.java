import gnu.prolog.*;
import gnu.prolog.term.VariableTerm;

import java.util.Map;
import java.util.Scanner;

public class Main {

    public static String prologFilePath = "c:/Users/USER/Desktop/Учеба/Системы ИИ/lab1.pl";

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        // Get user input
        System.out.print("Как тебя зовут?: ");
        String userName = scanner.nextLine();
        System.out.println("Привет, " + userName + "!");

        System.out.print("Выбери персонажа (isaac/magdalene/cain/judas/samson/eve/azazel): ");
        String character = scanner.nextLine().trim();

        System.out.print("Выбери предмет (breakfast/synthoil/lucky_foot/stigmata/the_mark/glass_eye/wooden_spoon/magic_mushroom): ");
        String item = scanner.nextLine().trim();

        // Generate and print recommendations
        if (!character.isEmpty() && !item.isEmpty()) {
            for (String recommendation : getRecommendations(character, item)) {
                System.out.println(recommendation);
            }
        } else {
            System.out.println("Вы не выбрали персонажа или предмет.");
        }

        scanner.close();
    }

    public static String[] getRecommendations(String character, String item) {
        try {
            // Consult Prolog file
            String consultQuery = "consult('" + prologFilePath + "')";
            gnu.prolog.term.Query consult = new Query(consultQuery);
            if (!consult.hasSolution()) {
                return new String[]{"Ошибка при загрузке Prolog файла."};
            }

            // Prepare Prolog query with character and item
            VariableTerm newHealth = new VariableTerm("NewHealth");
            VariableTerm newDamage = new VariableTerm("NewDamage");
            VariableTerm newSpeed = new VariableTerm("NewSpeed");
            VariableTerm newLuck = new VariableTerm("NewLuck");

            String prologQuery = String.format(
                    "new_health(%s, %s, %s), new_damage(%s, %s, %s), new_speed(%s, %s, %s), new_luck(%s, %s, %s)",
                    character, item, newHealth, character, item, newDamage,
                    character, item, newSpeed, character, item, newLuck
            );

            Query query = new Query(prologQuery);
            Map<String, Term>[] results = query.allSolutions();

            if (results.length == 0) {
                return new String[]{"Нет рекомендаций для данного персонажа и предмета."};
            }

            String[] recommendations = new String[results.length];
            for (int i = 0; i < results.length; i++) {
                recommendations[i] = String.format(
                        "После получения %s, %s имеет следующие показатели:\n" +
                                "Здоровье: %s, Урон: %s, Скорость: %s, Удача: %s",
                        item, character,
                        results[i].get("NewHealth"),
                        results[i].get("NewDamage"),
                        results[i].get("NewSpeed"),
                        results[i].get("NewLuck")
                );
            }
            return recommendations;

        } catch (Exception e) {
            e.printStackTrace();
            return new String[]{"Произошла ошибка при выполнении запроса."};
        }
    }
}
