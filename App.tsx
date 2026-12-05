 
   
import { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, Alert, StyleSheet} from 'react-native';

/* Les types */
type categorie = "cours" | "transport" | "vie";

type Depenses = { id: number;libelle: string; montant: number;categorie: categorie;validee: boolean;};

export default function App() {

  /* Les états */
  const [libelle, setlibelle] = useState("");
  const [montant, setMontant] = useState("");
  const [categorie, setCategorie] = useState<categorie>("cours");
  const [prochainId, setProchain] = useState(5);

  const [depenses, setDepenses] = useState<Depenses[]>([
    { id: 1, libelle: "cahier", montant: 35, categorie: "cours", validee: true },
    { id: 2, libelle: "transport", montant: 20, categorie: "transport", validee: false },
    { id: 3, libelle: "livre", montant: 120, categorie: "cours", validee: true },
    { id: 4, libelle: "cafe", montant: 15, categorie: "vie", validee: false }
  ]);

  /* Mode modification */
   const [idModification, setIdModification] = useState(0);
  /* Filtre */
  const [filtre, setFiltre] = useState("toutes");
  /* Statistiques : toujours calculées sur toutes les dépenses */
  const nombreDepenses = depenses.length;

  const montantTotal = depenses.reduce(
    (somme, d) => somme + d.montant, 0
  );

  const montantValide = depenses
    .filter(d => d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const montantEnAttente = depenses
    .filter(d => !d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const budgetDepart = 200;
  const budgetRestant = budgetDepart - montantTotal;

  /* Dépenses visibles selon le filtre */
  const depensesAffichees =
    filtre === "toutes"
      ? depenses
      : depenses.filter(d => !d.validee);

  /* Réinitialiser le formulaire */
  const annulerModification = () => {
    setlibelle("");
    setMontant("");
    setCategorie("cours");
    setIdModification(0);
  };

  /* Ajouter ou modifier une dépense */
  const ajouterDepense = () => {

    const libelleV = libelle.trim();

    if (libelleV === "") {
      Alert.alert("Erreur", "Le libellé est vide");
      return;
    }

    if (montant.trim() === "") {
      Alert.alert("Erreur", "Le montant est vide");
      return;
    }

    const montantNormalise = montant.trim().replace(",", ".");
    const parties = montantNormalise.split(".");

    if (parties[1] && parties[1].length > 2) {
      Alert.alert("Erreur", "Maximum deux chiffres après la virgule");
      return;
    }

    const montantNombre = Number(montantNormalise);

    if (!Number.isFinite(montantNombre) || montantNormalise === "") {
      Alert.alert("Erreur", "Le montant doit être un nombre");
      return;
    }

    if (montantNombre <= 0) {
      Alert.alert("Erreur", "Le montant doit être supérieur à zéro");
      return;
    }

    /* Si on est en mode modification */
    if (idModification !== null) {

      setDepenses(anciennes =>
        anciennes.map(d =>
          d.id === idModification
            ? {
                ...d,
                libelle: libelleV,
                montant: montantNombre,
                categorie: categorie
              }
            : d
        )
      );

    } else {

      /* Si on est en mode ajout */
      const nouvelleDepense: Depenses = {
        id: prochainId,
        libelle: libelleV,
        montant: montantNombre,
        categorie: categorie,
        validee: false
      };

      setDepenses(anciennes => [...anciennes, nouvelleDepense]);
      setProchain(id => id + 1);
    }

    /* Vider le formulaire après l'opération */
    annulerModification();
  };

  /* Valider ou remettre en attente */
  const changerStatut = (id: number) => {
    setDepenses(anciennes =>
      anciennes.map(d =>
        d.id === id
          ? { ...d, validee: !d.validee }
          : d
      )
    );
  };

  /* Supprimer une dépense */
  const supprimerDepense = (id: number) => {
    setDepenses(anciennes =>
      anciennes.filter(d => d.id !== id)
    );

    if (idModification === id) {
      annulerModification();
    }
  };

  /* Préparer la modification */
  const modifierDepense = (depense: Depenses) => {
    setlibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);
    setIdModification(depense.id);
  };

  /* Affichage */
  return (
    <View style={styles.page}>

      <Text style={styles.titre}>CampusBudget</Text>

      <Text style={styles.sousTitre}>Statistiques</Text>

      <Text>Nombre de dépenses : {nombreDepenses}</Text>
      <Text>Montant total : {montantTotal} MAD</Text>
      <Text>Montant validé : {montantValide} MAD</Text>
      <Text>Montant en attente : {montantEnAttente} MAD</Text>

      {budgetRestant >= 0 ? (
        <Text style={styles.vert}>
          Budget restant : {budgetRestant} MAD
        </Text>
      ) : (
        <Text style={styles.rouge}>
          Budget dépassé de {Math.abs(budgetRestant)} MAD
        </Text>
      )}

      <Text style={styles.sousTitre}>Formulaire</Text>

      <TextInput
        placeholder="Libellé"
        value={libelle}
        onChangeText={setlibelle}
        style={styles.input}
      />

      <TextInput
        placeholder="Montant"
        value={montant}
        onChangeText={setMontant}
        keyboardType="decimal-pad"
        style={styles.input}
      />

      <Text>Catégorie :</Text>

      <View style={styles.ligne}>
        {(["cours", "transport", "vie"] as categorie[]).map(cat => (
          <Pressable
            key={cat}
            onPress={() => setCategorie(cat)}
            style={[
              styles.boutonCategorie,
              categorie === cat && styles.selection
            ]}
          >
            <Text>{cat}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={styles.ajouter}
        onPress={ajouterDepense}
      >
        <Text style={styles.texteBlanc}>
          {idModification !== null ? "Enregistrer" : "Ajouter"}
        </Text>
      </Pressable>

      {idModification !== null && (
        <Pressable
          style={styles.annuler}
          onPress={annulerModification}
        >
          <Text>Annuler</Text>
        </Pressable>
      )}

      <Text style={styles.sousTitre}>Liste des dépenses</Text>

      {/* Les deux boutons de filtre */}
      <View style={styles.ligne}>

        <Pressable
          style={[
            styles.boutonCategorie,
            filtre === "toutes" && styles.selection
          ]}
          onPress={() => setFiltre("toutes")}
        >
          <Text>Toutes</Text>
        </Pressable>

        <Pressable
          style={[
            styles.boutonCategorie,
            filtre === "attente" && styles.selection
          ]}
          onPress={() => setFiltre("attente")}
        >
          <Text>En attente</Text>
        </Pressable>

      </View>

      <FlatList
        data={depensesAffichees}
        keyExtractor={item => item.id.toString()}

        ListEmptyComponent={
          <Text style={styles.vide}>
            Aucune dépense disponible.
          </Text>
        }

        renderItem={({ item }) => (
          <View style={styles.carte}>

            <Text style={styles.nom}>{item.libelle}</Text>

            <Text>Montant : {item.montant} MAD</Text>
            <Text>Catégorie : {item.categorie}</Text>

            <Text>
              Statut : {item.validee ? "Validée" : "En attente"}
            </Text>

            {/* Bouton validation */}
            <Pressable
              style={styles.valider}
              onPress={() => changerStatut(item.id)}
            >
              <Text style={styles.texteBlanc}>
                {item.validee ? "Remettre en attente" : "Valider"}
              </Text>
            </Pressable>

            {/* Bouton modification */}
            <Pressable
              style={styles.modifier}
              onPress={() => modifierDepense(item)}
            >
              <Text style={styles.texteBlanc}>Modifier</Text>
            </Pressable>

            {/* Bouton suppression */}
            <Pressable
              style={styles.supprimer}
              onPress={() => supprimerDepense(item.id)}
            >
              <Text style={styles.texteBlanc}>Supprimer</Text>
            </Pressable>

          </View>
        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  page: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
    backgroundColor: "#F5F5F5"
  },

  titre: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15
  },

  sousTitre: {
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 10
  },

  input: {
    borderWidth: 1,
    borderColor: "#CCC",
    padding: 10,
    marginVertical: 8,
    borderRadius: 8,
    backgroundColor: "white"
  },

  ligne: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 8
  },

  boutonCategorie: {
    backgroundColor: "#DDD",
    padding: 10,
    borderRadius: 8
  },

  selection: {
    backgroundColor: "#93C5FD"
  },

  ajouter: {
    backgroundColor: "#2563EB",
    padding: 12,
    alignItems: "center",
    borderRadius: 8,
    marginTop: 8
  },

  annuler: {
    backgroundColor: "#DDD",
    padding: 10,
    alignItems: "center",
    marginTop: 5,
    borderRadius: 8
  },

  valider: {
    backgroundColor: "#16A34A",
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center"
  },

  modifier: {
    backgroundColor: "#2563EB",
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center"
  },

  supprimer: {
    backgroundColor: "#DC2626",
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center"
  },

  carte: {
    backgroundColor: "white",
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    elevation: 2
  },

  nom: {
    fontSize: 18,
    fontWeight: "bold"
  },

  vert: {
    color: "green",
    fontWeight: "bold",
    marginTop: 8
  },

  rouge: {
    color: "red",
    fontWeight: "bold",
    marginTop: 8
  },

  vide: {
    textAlign: "center",
    marginTop: 20
  },

  texteBlanc: {
    color: "white",
    fontWeight: "bold"
  }

});
