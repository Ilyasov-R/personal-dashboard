import Empty from "../../shared/ui/Empty/Empty";
import Tile from "../../shared/ui/Tile/Tile";
import ProfileForm from "../../features/profile/ui/ProfileForm";
import styles from "./DashboardPage.module.css";

const sections = ["Профиль", "Календарь", "Привычки", "Развлечения", "Новости"];

function DashboardPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Ваше пространство</p>
        <h1>Личный календарь и новости</h1>
      </header>
      <div className={styles.grid}>
        {sections.map((section) => (
          <Tile key={section} title={section}>
            {section === "Профиль" ? (
              <ProfileForm />
            ) : (
              <Empty message="Раздел появится на следующих этапах." />
            )}
          </Tile>
        ))}
      </div>
    </main>
  );
}

export default DashboardPage;
