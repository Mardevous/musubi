import { CalendarDays, House, Images, MessageSquare, Store, UserRound } from "lucide-react";

export const navItems = [
    { path: "/dashboard", label: "Accueil", title: "Musubi", subtitle: "Camille & Lucas", Icon: House },
    { path: "/messages", label: "Chat", title: "Chat", subtitle: "Votre conversation", Icon: MessageSquare },
    { path: "/calendar", label: "Agenda", title: "Calendrier", subtitle: "Décembre 2026", Icon: CalendarDays },
    { path: "/space", label: "Souvenirs", title: "Souvenirs", subtitle: "Drive & Liste d’envies", Icon: Images },
    { path: "/activities", label: "Boutique", title: "Boutique", subtitle: "Box & Objets du couple", Icon: Store }
];

export const profilePage = { path: "/profile", title: "Profil", subtitle: "Mon compte", Icon: UserRound };
