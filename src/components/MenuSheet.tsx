import {
    IonContent,
    IonItem,
    IonLabel,
    IonModal,
    IonList,
    IonIcon,
    IonButton,
    IonFab,
    IonFabList,
    IonFabButton,
} from "@ionic/react";

import {
    personOutline,
    trophyOutline,
    heartOutline,
    diceOutline,
    addCircleOutline,
    menuOutline,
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
        <IonFab
            vertical="bottom"
            horizontal="start"
            slot="fixed"
        >
            <IonFabButton>
                <IonIcon icon={menuOutline} />
            </IonFabButton>

            <IonFabList side="top" >

                <IonFabButton routerLink="/profile">
                   <IonItem 
                        button
                        routerLink={
                            isLoggedIn
                                ? "/profile"
                                : "/login"
                        }
                        onClick={onClose}
                        >
                            

                    </IonItem>
                    <IonIcon icon={personOutline} />
                </IonFabButton>

                <IonFabButton routerLink="/leaderboard">
                    <IonIcon icon={trophyOutline} />
                </IonFabButton>

                <IonFabButton routerLink="/favorites">
                    <IonIcon icon={heartOutline} />
                </IonFabButton>

                <IonFabButton>
                    <IonIcon icon={diceOutline} />
                </IonFabButton>

                <IonFabButton routerLink="/add">
                    <IonIcon icon={addCircleOutline} />
                </IonFabButton>

            </IonFabList>
        </IonFab>
    );
};

export default MenuSheet;
