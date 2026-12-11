import dotenv from "dotenv";
import { sendTestEmail } from "./services/emailService.js";

dotenv.config();

try {

    await sendTestEmail();

} catch (error) {

    console.error("Erreur lors de l'envoi :", error.message);

    process.exitCode = 1;

}