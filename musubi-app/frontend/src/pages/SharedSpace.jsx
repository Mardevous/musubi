import { useState } from "react";
import MockupMedia from "../components/MockupMedia";
import FeatureDialog from "../components/FeatureDialog";

const albums = [
    { title: "Septembre 2026", detail: "24 souvenirs · Lisbonne", image: "lisbon" },
    { title: "Novembre 2026", detail: "12 souvenirs · Cuisine", image: "cooking" }
];

const initialWishes = [
    { title: "Aller au marché de Noël à Lyon", status: "Ajouté au séjour", tone: "pink" },
    { title: "Tester la Box Poterie à deux", status: "Idée", tone: "blue" },
    { title: "Week-end à Amsterdam au printemps", status: "Projet", tone: "amber" }
];

export default function SharedSpace() {
    const [album, setAlbum] = useState(null);
    const [showWish, setShowWish] = useState(false);
    const [wishes, setWishes] = useState(initialWishes);
    const [photos, setPhotos] = useState([]);
    const [uploadError, setUploadError] = useState("");

    function addWish(event) {
        event.preventDefault();
        const title = String(new FormData(event.currentTarget).get("title")).trim();
        if (!title) return;
        setWishes(current => [...current, { title, status: "Idée", tone: "blue" }]);
        setShowWish(false);
    }

    async function addPhotos(event) {
        const files = Array.from(event.target.files ?? []);
        if (!files.length) return;
        if (files.length > 6 || files.some(file => !file.type.startsWith("image/") || file.size > 10 * 1024 * 1024)) {
            setUploadError("Choisis jusqu’à six images de moins de 10 Mo chacune.");
            return;
        }
        try {
            const previews = await Promise.all(files.map(file => new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve({ id: crypto.randomUUID(), name: file.name, src: String(reader.result) });
                reader.onerror = reject;
                reader.readAsDataURL(file);
            })));
            setPhotos(current => [...current, ...previews]);
            setUploadError("");
        } catch {
            setUploadError("Une des images ne peut pas être ouverte.");
        }
    }

    return (
        <div className="feature-stack memories-page">
            <section className="feature-card feature-amber recap-card">
                <p className="feature-meta">Récap · Il y a 3 mois</p>
                <h2 className="feature-title">Votre week-end à Lisbonne</h2>
                <p>24 photos et 2 vidéos rangées</p>
                <button className="feature-button" onClick={() => setAlbum(albums[0])}>Voir plus</button>
            </section>

            <section className="feature-group">
                <div className="feature-row">
                    <h2 className="feature-title">Drive partagé</h2>
                    <label className="text-control upload-label">
                        Ajouter photos
                        <input type="file" accept="image/*" multiple onChange={addPhotos} />
                    </label>
                </div>
                {uploadError && <p className="feature-meta" role="alert">{uploadError}</p>}
                <div className="album-grid">
                    {albums.map(item => (
                        <button key={item.image} type="button" className="feature-card album-card" onClick={() => setAlbum(item)}>
                            <MockupMedia name={item.image} />
                            <div className="album-copy"><strong>{item.title}</strong><p className="feature-meta">{item.detail}</p></div>
                        </button>
                    ))}
                    {photos.map(photo => (
                        <article key={photo.id} className="feature-card album-card">
                            <img className="album-photo" src={photo.src} alt={photo.name} />
                            <div className="album-copy"><strong>{photo.name}</strong><p className="feature-meta">Aperçu local</p></div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="feature-card wishes-card">
                <div className="feature-row">
                    <h2 className="feature-title">Liste d’envies commune</h2>
                    <strong className="feature-meta">{wishes.length} idées</strong>
                </div>
                <ul className="feature-list wish-list">
                    {wishes.map(({ title, status, tone }, index) => (
                        <li key={index}><span>{title}</span><span className={`feature-chip feature-${tone}`}>{status}</span></li>
                    ))}
                </ul>
                <button className="feature-button" onClick={() => setShowWish(true)}>Ajouter une envie à deux</button>
            </section>

            {album && <FeatureDialog title={album.title} onClose={() => setAlbum(null)}>
                <MockupMedia name={album.image} className="live-image" />
                <p>{album.detail}</p>
            </FeatureDialog>}
            {showWish && <FeatureDialog title="Ajouter une envie à deux" onClose={() => setShowWish(false)}>
                <form className="feature-form" onSubmit={addWish}>
                    <label htmlFor="wish-title">Votre envie</label>
                    <input id="wish-title" name="title" maxLength={100} required />
                    <button className="feature-button">Ajouter à cette liste</button>
                </form>
            </FeatureDialog>}
        </div>
    );
}
