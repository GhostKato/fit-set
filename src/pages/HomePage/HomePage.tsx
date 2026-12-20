import { useMemo } from "react";
import { useAppSelector } from "../../redux/hooks";
import { TodayNutritionBoard } from "../../components/TodayNutritionBoard/TodayNutritionBoard";
import { WorkoutNotificationBoard } from "./components/WorkoutNotificationBoard/WorkoutNotificationBoard";
import { WorkoutScheduleBoard } from "./components/WorkoutScheduleBoard/WorkoutScheduleBoard";
import { useLanguage } from "../../context/LanguageContext";
import { translateDay } from "../../i18n";
import type { UserProfile } from "../../types/user";
import type { WeekDay } from "../../types/exercise";
import styles from "./HomePage.module.css";
import { Footer } from "../../components/Footer/Footer";

interface HomePageProps {
  user: UserProfile;
}

const DAYS_BY_GET_DAY: WeekDay[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export const HomePage = ({ user }: HomePageProps) => {
  const { language, t } = useLanguage();
  const exercises = useAppSelector((state) => state.exercises.items);

  const todayName = DAYS_BY_GET_DAY[new Date().getDay()];

  const todayExercises = useMemo(() => {
    return exercises.filter(
      (item) => item.isActive && item.days.includes(todayName),
    );
  }, [exercises, todayName]);

  return (
    <div className={styles.page}>
      <h1 className={styles.greeting}>
        {t.homeGreeting}, {user.name || t.homeDefaultUser}!
      </h1>
      <p className={styles.dateText}>
        {t.homeToday}: <strong>{translateDay(todayName, language)}</strong>
      </p>

      <WorkoutNotificationBoard
        todayName={todayName}
        todayExercises={todayExercises}
      />

      <TodayNutritionBoard />

      <WorkoutScheduleBoard exercises={exercises} todayName={todayName} />
      <Footer />
    </div>
  );
};
