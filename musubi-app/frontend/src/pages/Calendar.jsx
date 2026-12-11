import { useState } from "react";
import { Clock3 } from "lucide-react";
import FeatureDialog from "../components/FeatureDialog";

const days = ["L", "M", "M", "J", "V", "S", "D"];
const initialPlans = [
    { title: "Train Berlin → Lyon (Lucas)", status: "Confirmé", tone: "pink" },
    { title: "Activité · Box Origami & Thé", status: "Livrée", tone: "blue" },
    { title: "Marché de Noël Croix-Rousse", status: "À faire", tone: "neutral" }
];

function dayTone(day) {
    if (day >= 22 && day <= 25) return "trip";
    if (day === 10) return "today";
    if (day === 12 || day === 13) return "shared";
    if (day === 15) return "lucas";
    if (day === 19) return "camille";
    return "";
}

export default function Calendar() {
    const [selected, setSelected] = useState(null);
    const [open, setOpen] = useState(false);
    const [plans, setPlans] = useState(initialPlans);

    function addPlan(event) {
        event.preventDefault();
        const title = String(new FormData(event.currentTarget).get("title")).trim();
        if (!title) return;
        setPlans(current => [...current, { title, status: "À faire", tone: "neutral" }]);
        setOpen(false);
    }

    return (
        <div className="feature-stack calendar-page">
            <section aria-label="Calendrier de décembre 2026" className="feature-group">
                <div className="feature-legend">
                    <span className="feature-chip feature-pink">Repos Camille</span>
                    <span className="feature-chip feature-blue">Repos Lucas</span>
                    <span className="feature-chip feature-amber">En commun</span>
                </div>
                <div className="feature-card calendar-grid">
                    {days.map((day, index) => <span className="calendar-weekday" key={index}>{day}</span>)}
                    {Array.from({ length: 21 }, (_, index) => index + 7).map(day => (
                        <button key={day} type="button" className={`calendar-day ${dayTone(day)}`}
                            aria-label={`${day} décembre`} aria-pressed={selected === day} onClick={() => setSelected(day)}>
                            {day}
                        </button>
                    ))}
                </div>
                {selected && <p className="feature-meta" role="status">{selected} décembre sélectionné.</p>}
            </section>

            <section className="feature-group">
                <div className="feature-row">
                    <h2 className="feature-title">Séjour à Lyon · 22–25 déc.</h2>
                    <strong className="feature-accent feature-meta">J−12</strong>
                </div>
                <div className="feature-card feature-pink plans-card">
                    <div className="feature-row">
                        <h3>Budget & Réservations</h3>
                        <strong className="feature-accent feature-meta">145 € / 200 €</strong>
                    </div>
                    <ul className="feature-list">
                        {plans.map(({ title, status, tone }, index) => (
                            <li key={index}><span>{title}</span><span className={`feature-chip feature-${tone}`}>{status}</span></li>
                        ))}
                    </ul>
                    <button className="feature-button" onClick={() => setOpen(true)}>Ajouter une activité ou dépense</button>
                </div>
            </section>

            <aside className="feature-card feature-blue calendar-call">
                <Clock3 size={19} aria-hidden="true" />
                <div><strong>Appel ce soir à 20:30</strong><p className="feature-meta">Créneau commun validé</p></div>
                <span className="feature-chip">30 min</span>
            </aside>

            {open && <FeatureDialog title="Ajouter une activité ou dépense" onClose={() => setOpen(false)}>
                <form className="feature-form" onSubmit={addPlan}>
                    <label htmlFor="plan-title">Intitulé</label>
                    <input id="plan-title" name="title" maxLength={100} required />
                    <button className="feature-button">Ajouter à ce calendrier</button>
                </form>
            </FeatureDialog>}
        </div>
    );
}
