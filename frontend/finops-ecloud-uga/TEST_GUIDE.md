# Guide des Tests - Jest & React Testing Library

## 📋 Configuration

Notre projet est configuré avec:
- **Jest** v30.2.0 - Test runner
- **React Testing Library** v16.3.2 - Utilitaires de test
- **jsdom** - Environnement de test pour le DOM

## 🚀 Lancer les tests

```bash
# Exécuter tous les tests
npm test

# Mode watch (rerun les tests au changement de fichiers)
npm test -- --watch

# Avec couverture de code
npm test -- --coverage

# Tests spécifiques
npm test -- dashboard-chart.test.tsx

# Tests de fichiers modifiés
npm test -- --onlyChanged
```

## 📂 Structure des tests

Les tests sont organisés dans le dossier `test/`:

```
test/
├── dashboard-chart.test.tsx    # Tests du graphique principal
├── stat-card.test.tsx          # Tests des cartes statistiques
├── cost-chart.test.tsx         # Tests du graphique des coûts
├── lib.utils.test.ts           # Tests des utilitaires
└── setup.test.ts               # Tests de configuration
```

## ✅ Tests créés

### 1. **DashboardChart** (`dashboard-chart.test.tsx`)
- ✓ Rendu sans erreur
- ✓ Dimensions correctes
- ✓ Gestion des données vides
- ✓ Conteneur responsive

### 2. **StatCard** (`stat-card.test.tsx`)
- ✓ Affichage titre et valeur
- ✓ Tendance positive/négative
- ✓ Classe personnalisée
- ✓ Rendu des icônes
- ✓ Valeurs de type string

### 3. **CostChart** (`cost-chart.test.tsx`)
- ✓ Rendu du graphique
- ✓ Gestion des données vides

### 4. **Utilitaires** (`lib.utils.test.ts`)
- ✓ Combinaison de classes
- ✓ Classes conditionnelles
- ✓ Suppression des doublons

### 5. **Configuration** (`setup.test.ts`)
- ✓ Vérification jest-dom
- ✓ Vérification ResizeObserver mock

## 🔧 Ajouter de nouveaux tests

### Exemple: Tester un nouveau composant

```typescript
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { YourComponent } from "@/components/your-component";

describe("YourComponent", () => {
  it("renders correctly", () => {
    render(<YourComponent />);
    expect(screen.getByText("Expected text")).toBeInTheDocument();
  });

  it("handles user interactions", async () => {
    render(<YourComponent />);
    const button = screen.getByRole("button");
    
    await userEvent.click(button);
    
    expect(screen.getByText("After click")).toBeInTheDocument();
  });
});
```

## 🔍 Couverture de code

Voir les rapports de couverture:

```bash
npm test -- --coverage
```

Le rapport HTML sera généré dans `coverage/lcov-report/index.html`

## 🚀 GitLab CI

Le fichier `.gitlab-ci.yml` est configuré pour:

1. **Étape test** - Jest avec rapport de couverture
2. **Lint** - ESLint validation
3. **Build** - Next.js build

Les tests s'exécutent automatiquement sur:
- Les merge requests
- Les pushes sur `main` et `develop`

## 🐛 Déboguer les tests

### Mode verbose:
```bash
npm test -- --verbose
```

### Pour un test spécifique:
```bash
npm test -- dashboard-chart.test.tsx --watch
```

### Debug in VS Code:
Ajouter au `launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Debug",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand", "--watch"],
  "console": "integratedTerminal"
}
```

## 📚 Ressources

- [React Testing Library Docs](https://testing-library.com/react)
- [Jest Documentation](https://jestjs.io/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
