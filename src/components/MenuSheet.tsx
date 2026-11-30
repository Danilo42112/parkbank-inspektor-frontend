import {
    IonContent,
    IonItem,
    IonLabel,
    IonModal,
    IonList,
    IonIcon,
    IonButton,
} from "@ionic/react";

import {
    personOutline,
    trophyOutline,
    heartOutline,
    diceOutline,
    addCircleOutline,
} from "ionicons/icons";

import { useTranslation } from "react-i18next";
import "./MenuSheet.css";

interface MenuSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

const MenuSheet: React.FC<MenuSheetProps> = ({
    isOpen,
    onClose,
}) => {
    const { t } = useTranslation();
    // Simulierte Authentifizierung (für die Demo)
    const isLoggedIn = false;
    return (
        <IonModal
            isOpen={isOpen}
            onDidDismiss={onClose}
            className="menu-sheet"
        >
            <IonContent>
                <IonList>
                    <IonItem
                        button
                        routerLink={
                            isLoggedIn
                                ? "/profile"
                                : "/login"
                        }
                        onClick={onClose}
                    >
                        <IonIcon slot="start" icon={personOutline} />
                        <IonLabel>
                            {t("nav.profile")}
                        </IonLabel>
                    </IonItem>

                    <IonItem button routerLink="/leaderboard" onClick={onClose}>
                        <IonIcon slot="start" icon={trophyOutline} />
                        <IonLabel>
                            {t("nav.leaderboard")}
                        </IonLabel>
                    </IonItem>

                    <IonItem button routerLink="/favorites" onClick={onClose}>
                        <IonIcon slot="start" icon={heartOutline} />
                        <IonLabel>
                            {t("nav.favorites")}
                        </IonLabel>
                    </IonItem>

                    <IonItem button onClick={onClose}>
                        <IonIcon slot="start" icon={diceOutline} />
                        <IonLabel>
                            {t("nav.randomizer")}
                        </IonLabel>
                    </IonItem>

                    <IonItem button routerLink="/add" onClick={onClose}>
                        <IonButton expand="block" routerLink="/add" className="add-bench-button">
                            <IonIcon slot="start" icon={addCircleOutline} />
                            <IonLabel>
                                {t("nav.add")}
                            </IonLabel>
                        </IonButton>
                    </IonItem>
                </IonList>
            </IonContent>
        </IonModal>
    );
};

export default MenuSheet;