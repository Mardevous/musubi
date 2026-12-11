import { useState } from "react";
import { Camera, Heart, LockKeyhole, PartyPopper, Plane, PlaneTakeoff } from "lucide-react";
import MockupMedia from "../components/MockupMedia";

const highlights = [
    { title: "Retrouvailles", value: "J-12", detail: "22 déc. · Lyon", tone: "pink", Icon: PlaneTakeoff },
    { title: "Ensemble", value: "142 j", detail: "5 mois dans 9 j", tone: "neutral", Icon: Heart },
    { title: "Distance", value: "840 km", detail: "Lyon ⇆ Berlin", tone: "blue", Icon: Plane },
    { title: "Prochaine date", value: "5 mois", detail: "Dans 9 jours", tone: "neutral", Icon: PartyPopper }
];

export default function Dashboard() {
    const [answer, setAnswer] = useState("");
    const [savedAnswer, setSavedAnswer] = useState("");
    const [photo, setPhoto] = useState("");
    const [photoError, setPhotoError] = useState("");

    function previewPhoto(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
            setPhotoError("Choisis une image de moins de 10 Mo.");
            return;
        }
        setPhotoError("");
        const reader = new FileReader();
        reader.onload = () => setPhoto(String(reader.result));
        reader.onerror = () => setPhotoError("Cette image ne peut pas être ouverte.");
        reader.readAsDataURL(file);
    }

    return (
        <div className="feature-stack">
            <section className="highlights-grid" aria-label="Vos repères">
                {highlights.map(({ title, value, detail, Icon, tone }) => (
                    <article key={title} className={`feature-card highlight feature-${tone}`}>
                        <div className="feature-row"><h2>{title}</h2><Icon size={17} aria-hidden="true" /></div>
                        <strong className="highlight-value">{value}</strong>
                        <p>{detail}</p>
                    </article>
                ))}
            </section>

            <section className="feature-card feature-amber daily-card" aria-labelledby="daily-title">
                <MockupMedia name="dailyMascot" className="daily-mascot" />
                <p className="feature-meta">Sujet du jour · 10 déc.</p>
                <h2 id="daily-title" className="feature-title">Quel petit rituel de notre semaine te fait le plus sourire ?</h2>
                {savedAnswer ? (
                    <p className="daily-notice" role="status">Ta réponse sur cet écran · {savedAnswer}</p>
                ) : (
                    <p className="daily-notice"><LockKeyhole size={17} aria-hidden="true" /> Lucas a déjà répondu ! Envoie ta réponse pour la découvrir.</p>
                )}
                <form className="feature-form" onSubmit={event => {
                    event.preventDefault();
                    if (answer.trim()) setSavedAnswer(answer.trim());
                }}>
                    <label htmlFor="daily-answer">Ta réponse</label>
                    <input id="daily-answer" value={answer} onChange={event => setAnswer(event.target.value)} placeholder="Ex. Nos vocaux du matin dans le métro…" maxLength={240} required />
                    <button className="feature-button">Envoyer ma réponse</button>
                </form>
            </section>

            <section aria-labelledby="live-title" className="feature-group">
                <div className="feature-row">
                    <h2 id="live-title" className="feature-title">En direct de Lucas</h2>
                    <span className="feature-chip feature-blue">● Dispo</span>
                </div>
                <article className="feature-card live-card">
                    <div className="live-heading">
                        <h3>Serein · Pause café</h3>
                        <p className="feature-meta">Il y a 18 min · Berlin</p>
                    </div>
                    {photo ? <img className="local-photo" src={photo} alt="Aperçu de ma photo du jour" /> : <MockupMedia className="live-image" name="coffee" />}
                    <div className="voice-preview">
                        <span className="voice-icon" aria-hidden="true">▷</span>
                        <div><div className="voice-wave" aria-hidden="true" /><p>0:14 · Note vocale</p></div>
                    </div>
                    <label className="feature-button feature-button-blue upload-label">
                        <Camera size={19} aria-hidden="true" /> Partager ma photo du jour
                        <input type="file" accept="image/*" onChange={previewPhoto} />
                    </label>
                    {photo && <p className="feature-meta" role="status">Aperçu local de ta photo.</p>}
                    {photoError && <p className="feature-meta" role="alert">{photoError}</p>}
                </article>
            </section>
        </div>
    );
}
