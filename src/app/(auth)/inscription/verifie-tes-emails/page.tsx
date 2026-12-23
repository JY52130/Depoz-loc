import { CarteAuth } from "@/components/CarteAuth";

export const metadata = {
  title: "Confirmez votre adresse email — Dépôt Malin",
};

export default function Page() {
  return (
    <CarteAuth titre="Plus qu'une étape !">
      <div className="flex flex-col gap-3 text-sm text-gray-700">
        <p>
          Nous venons de vous envoyer un email. Cliquez sur le lien qu&apos;il
          contient pour confirmer votre adresse et activer votre compte.
        </p>
        <p>
          Vous ne le voyez pas ? Regardez dans les courriers indésirables
          (spams). L&apos;email peut mettre quelques minutes à arriver.
        </p>
        <p>
          <a href="/connexion" className="underline">
            Retour à la connexion
          </a>
        </p>
      </div>
    </CarteAuth>
  );
}
