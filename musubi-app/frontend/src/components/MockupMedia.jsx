import home from "../assets/mockup-home.png";
import shop from "../assets/mockup-shop.png";
import memories from "../assets/mockup-memories.png";

// Only the illustrated regions of the reference exports are displayed.
const media = {
    avatar: [home, 1378, 345, 67, 33, 33, ""],
    dailyMascot: [home, 1378, 308, 432, 64, 69, ""],
    coffee: [home, 1378, 34, 929, 333, 175, "Une tasse de café avec un cœur dessiné dans la mousse"],
    orderMascot: [shop, 1154, 319, 164, 52, 55, ""],
    origami: [shop, 1154, 17, 306, 368, 176, "Kit d’origami et de thé avec un ruban rouge"],
    mugs: [shop, 1154, 17, 714, 368, 160, "Deux mugs Musubi, rose et prune"],
    lisbon: [memories, 1008, 17, 397, 179, 113, "Une rue de Lisbonne décorée de parapluies colorés"],
    cooking: [memories, 1008, 206, 397, 179, 113, "Un plat partagé avec des pommes de terre rôties"]
};

export default function MockupMedia({ name, className = "" }) {
    const [image, fullHeight, x, y, width, height, alt] = media[name];
    const style = {
        aspectRatio: width + " / " + height,
        backgroundImage: `url("${image}")`,
        backgroundSize: (402 / width * 100) + "% auto",
        backgroundPosition: `${x / (402 - width) * 100}% ${y / (fullHeight - height) * 100}%`
    };
    return <div className={`mockup-media ${className}`} style={style} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} />;
}
