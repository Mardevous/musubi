import { useState } from "react";
import MockupMedia from "../components/MockupMedia";
import FeatureDialog from "../components/FeatureDialog";

const products = [
    {
        section: "Box d’activités en visio",
        title: "Box Origami & Thé",
        price: "24,90 €",
        description: "2 kits envoyés chez chacun pour plier et discuter ensemble en visio.",
        image: "origami",
        button: "Commander cette box"
    },
    {
        section: "Objets du lien",
        title: "Duo de Mugs Musubi",
        price: "29,00 €",
        description: "Prénoms personnalisés · Livré aux deux adresses.",
        image: "mugs",
        button: "Personnaliser le duo",
        tone: "blue"
    }
];

export default function Activities() {
    const [product, setProduct] = useState(null);

    return (
        <div className="feature-stack shop-page">
            <aside className="feature-card feature-blue order-card">
                <div>
                    <p className="feature-meta">Commande #MS-408</p>
                    <strong>Box Origami & Thé · En route</strong>
                    <p>Ajoutée à votre agenda (sam. 19 déc.)</p>
                </div>
                <MockupMedia className="order-mascot" name="orderMascot" />
            </aside>

            {products.map(item => (
                <section key={item.image} className="feature-group">
                    <h2 className="feature-title">{item.section}</h2>
                    <article className="feature-card product-card">
                        <MockupMedia name={item.image} />
                        <div className="product-copy">
                            <div className="feature-row">
                                <h3>{item.title}</h3>
                                <strong className="feature-accent product-price">{item.price}</strong>
                            </div>
                            <p>{item.description}</p>
                            <button className={`feature-button ${item.tone ? "feature-button-blue" : ""}`} onClick={() => setProduct(item)}>
                                {item.button}
                            </button>
                        </div>
                    </article>
                </section>
            ))}

            {product && <FeatureDialog title={product.title} onClose={() => setProduct(null)}>
                <MockupMedia name={product.image} className="live-image" />
                <p>{product.description}</p>
                <strong className="feature-accent">{product.price}</strong>
                <p>Les commandes ne sont pas encore disponibles.</p>
            </FeatureDialog>}
        </div>
    );
}
