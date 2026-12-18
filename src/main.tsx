import * as React from "react"
import { createRoot } from "react-dom/client"
import TacticalIntelligence from "./TacticalIntelligence"
import "./styles.css"

const portfolio = "https://footintelligence.framer.website"
function App() {
  const [language, setLanguage] = React.useState(() => {
    const query = new URLSearchParams(location.search).get("lang")
    if (query === "en" || query === "es") return query
    return navigator.language.toLowerCase().startsWith("es") ? "es" : "en"
  })
  const en = language === "en"
  const t = (es: string, english: string) => en ? english : es
  React.useEffect(() => {
    document.documentElement.lang = language
    const url = new URL(location.href)
    url.searchParams.set("lang", language)
    history.replaceState(null, "", url)
  }, [language])
  return <div className="shell">
    <header>
      <nav aria-label={t("Navegación","Navigation")}>
        <a className="brand" href={portfolio + (en ? "/en" : "")}>FOOTBALL INTELLIGENCE</a>
        <div className="nav-actions">
          <a href="https://github.com/joakofg7/tactical-intelligence">{t("Código en GitHub","Source on GitHub")} ↗</a>
          <div className="lang" aria-label="Language">
            <button aria-pressed={!en} onClick={() => setLanguage("es")}>ES</button>
            <button aria-pressed={en} onClick={() => setLanguage("en")}>EN</button>
          </div>
        </div>
      </nav>
      <div className="eyebrow">LAB 06 / EURO 2024</div>
      <h1>Tactical Intelligence</h1>
      <p>{t("Explora el camino de España hacia el título europeo a través de los datos de eventos, las redes de pases y la evolución del xG.","Explore Spain’s journey to the European title through event data, passing networks and expected goals.")}</p>
      <a className="back" href={portfolio + (en ? "/en" : "") + "/lab/tactical-intelligence"}>← {t("Volver al portfolio","Back to portfolio")}</a>
    </header>
    <TacticalIntelligence language={language} />
    <footer>Joaquín Ferraro Gutiérrez · Football Intelligence Lab</footer>
  </div>
}
createRoot(document.getElementById("root")!).render(<App />)
