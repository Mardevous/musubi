import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function FeatureDialog({ title, children, onClose }) {
    const dialog = useRef(null);

    useEffect(() => {
        const element = dialog.current;
        if (!element.open) element.showModal();
    }, []);

    return (
        <dialog ref={dialog} className="feature-dialog" onClose={onClose} aria-label={title}>
            <div className="feature-dialog-heading">
                <h2 className="feature-title">{title}</h2>
                <form method="dialog">
                    <button className="round-control" aria-label="Fermer"><X size={20} /></button>
                </form>
            </div>
            {children}
        </dialog>
    );
}
