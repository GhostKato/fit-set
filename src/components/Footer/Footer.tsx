import { useTheme } from "../../context/ThemeContext";
import styles from "./Footer.module.css";

const START_YEAR = 2026;

export const Footer = () => {
  const { theme } = useTheme();
  const currentYear = new Date().getFullYear();
  const yearLabel =
    currentYear > START_YEAR ? `${START_YEAR}–${currentYear}` : `${START_YEAR}`;

  const logoSrc =
    theme === "light"
      ? "/img/logo_dev_2d_transp_light.png"
      : "/img/logo_dev_2d_transp_dark.png";

  return (
    <footer className={styles.footer}>
      <a
        href="https://www.linkedin.com/in/maksym-osadchenko"
        target="_blank"
        rel="noopener noreferrer"
        className={styles.authorBadge}>
        <span className={styles.authorLogoWrap}>
          <img src={logoSrc} alt="GhostKato" className={styles.authorLogo} />
        </span>
        <span className={styles.authorText}>
          Developed by <strong>GhostKato</strong> &copy; {yearLabel}
        </span>
      </a>
    </footer>
  );
};
