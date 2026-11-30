import {
    IonContent,
    IonModal,
} from "@ionic/react";

import { useTranslation } from "react-i18next";

import "./BenchDetailsModal.css";

interface Bench {
    id: number;
    name: string;
    image: string;
    trashCan: boolean;
    toilet: boolean;
    outlook: number;
    condition: number;
    cleanliness: number;
    reviews: number;
    ranking: number;
    comment: string;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    selectedBench: Bench | null;
}

const BenchDetailsModal: React.FC<Props> = ({
    isOpen,
    onClose,
    selectedBench,
}) => {
    const { t } = useTranslation();

    return (
        <IonModal
            isOpen={isOpen}
            onDidDismiss={onClose}
            breakpoints={[0, 0.4, 0.8]}
            initialBreakpoint={0.4}
        >
            <IonContent className="ion-padding">
                {selectedBench && (
                    <>
                        {/* Kopfbereich */}
                        <div className="bench-header">
                            <div className="bench-info">
                                <h2 className="bench-name">
                                    {selectedBench.name}
                                </h2>

                                <div className="icon-row">
                                    {selectedBench.trashCan && (
                                        <span title={t("bench.trashCan")}>
                                            🗑️
                                        </span>
                                    )}

                                    {selectedBench.toilet && (
                                        <span title={t("bench.toilet")}>
                                            🚻
                                        </span>
                                    )}
                                </div>
                            </div>

                            <img
                                src={selectedBench.image}
                                alt={selectedBench.name}
                                className="bench-image"
                            />
                        </div>

                        <div className="section-divider" />

                        {/* Bewertung */}
                        <h3>{t("bench.evaluation")}</h3>

                        <p>
                            {t("bench.outlook")}:
                            {" ⭐".repeat(
                                selectedBench.outlook
                            )}
                        </p>

                        <p>
                            {t("bench.condition")}:
                            {" ⭐".repeat(
                                selectedBench.condition
                            )}
                        </p>

                        <p>
                            {t("bench.cleanliness")}:
                            {" ⭐".repeat(
                                selectedBench.cleanliness
                            )}
                        </p>

                        <div className="section-divider" />

                        {/* Statistik */}

                        <div className="stats-row">
                            <div className="stat-card">
                                <strong>
                                    {selectedBench.reviews}
                                </strong>
                                <br />
                                {t("bench.reviews")}
                            </div>

                            <div className="stat-card">
                                <strong>
                                    #{selectedBench.ranking}
                                </strong>
                                <br />
                                {t("bench.ranking")}
                            </div>
                        </div>

                        <div className="section-divider" />
                        {/* Kommentar */}
                        <h3>{t("bench.comment")}</h3>
                        <div className="comment-box">
                            {selectedBench.comment}
                        </div>
                    </>
                )}
            </IonContent>
        </IonModal>
    );
};

export default BenchDetailsModal;