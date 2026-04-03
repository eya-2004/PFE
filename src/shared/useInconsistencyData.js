import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

// Instance axios partagée avec intercepteur 401 pour rediriger vers login si non authentifié
const api = axios.create({
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
});

api.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

/**
 * Hook pour gérer l'état et la récupération des données d'incohérence.
 * Il charge la liste des tables, les comptes de violations et les détails d'une table sélectionnée.
 */
export function useInconsistencyData() {
    // États pour stocker les différentes données
    const [tables, setTables] = useState([]);          // Liste des tables disponibles
    const [tableData, setTableData] = useState([]);    // Données détaillées pour la table sélectionnée
    const [selectedTable, setSelectedTable] = useState(''); // Nom de la table actuellement sélectionnée
    const [loading, setLoading] = useState(false);     // État de chargement général
    const [error, setError] = useState(null);          // Message d'erreur
    const [violationCounts, setViolationCounts] = useState({}); // Comptes de violations par table

    // 1. Charger la liste des tables ET les comptes de violations au montage du composant
    useEffect(() => {
        const fetchInitialData = async () => {
            setLoading(true);
            try {
                // Lancer les deux requêtes en parallèle pour optimiser le chargement
                const [tablesRes, countsRes] = await Promise.all([
                    api.get('/api/inconsistencies/tables'),
                    api.get('/api/inconsistencies/tables/violation-counts')
                ]);
                
                setTables(tablesRes.data);
                // S'assurer que violationCounts est toujours un objet
                setViolationCounts(countsRes.data || {});

                // Sélectionner la première table par défaut si la liste n'est pas vide
                if (tablesRes.data.length > 0) {
                    setSelectedTable(tablesRes.data[0]);
                }
            } catch (err) {
                console.error("Erreur lors du fetch initial:", err);
                if (err.response?.status !== 401) {
                    setError('Erreur lors du chargement des données initiales');
                }
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, []); // Le tableau vide [] assure que cet effet ne s'exécute qu'une fois au montage

    // 2. Charger les données de colonnes pour la table sélectionnée
    const fetchData = useCallback(async () => {
        if (!selectedTable) return; // Ne rien faire si aucune table n'est sélectionnée

        setLoading(true);
        setError(null);
        try {
            const { data } = await api.get(`/api/inconsistencies/tableandcol?tableName=${selectedTable}`);
            setTableData(data);
        } catch (err) {
            if (err.response?.status !== 401) {
                setError(err.message || 'Erreur de chargement des données de la table');
            }
        } finally {
            setLoading(false);
        }
    }, [selectedTable]); // useCallback se met à jour si selectedTable change

    // 3. Relancer fetchData dès que la table sélectionnée change
    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // 4. Calculer les statistiques globales à partir des données de la table
    const stats = (() => {
        if (!tableData.length) return { correct: 0, incorrect: 0 };
        const totalColumns = tableData.length;
        const totalCorrect = tableData.reduce((sum, item) => sum + (item.percentageCorrectData || 0), 0);
        const totalIncorrect = tableData.reduce((sum, item) => sum + (item.percentageInconsistency || 0), 0);

        return {
            correct:   totalCorrect / totalColumns,
            incorrect: totalIncorrect / totalColumns,
        };
    })();

    // 5. Trouver la colonne avec le taux d'incohérence le plus élevé
    const maxInconsistency = tableData.length
        ? tableData.reduce((max, item) => 
            item.percentageInconsistency > max.percentageInconsistency ? item : max, 
            tableData[0]
          )
        : null;

    // Retourner toutes les variables et fonctions nécessaires aux composants
    return {
        tables,
        tableData,
        selectedTable,
        setSelectedTable,
        loading,
        error,
        stats,
        maxInconsistency,
        violationCounts, // La nouvelle propriété est bien retournée
        refresh: fetchData, // Permet de recharger manuellement les données
    };
}