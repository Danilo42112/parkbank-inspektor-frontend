import {
    IonContent,
    IonItem,
    IonLabel,
    IonModal,
    IonList,
} from "@ionic/react";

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
                        <IonLabel>
                            👤 {t("nav.profile")}
                        </IonLabel>
                    </IonItem>

                    <IonItem button routerLink="/leaderboard">
                        <IonLabel>
                            🏆 {t("nav.leaderboard")}
                        </IonLabel>
                    </IonItem>

                    <IonItem button>
                        <IonLabel>
                            ❤️ {t("nav.favorites")}
                        </IonLabel>
                    </IonItem>

                    <IonItem button>
                        <IonLabel>
                            🎲 {t("nav.randomizer")}
                        </IonLabel>
                    </IonItem>

                    <IonItem button routerLink="/add">
                        <IonLabel>
                            ➕ {t("nav.add")}
                        </IonLabel>
                    </IonItem>
                </IonList>
            </IonContent>
        </IonModal>
    );
};

export default MenuSheet;