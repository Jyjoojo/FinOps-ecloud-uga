# Déploiement  du Backend 
cd backend
python -m venv venv
venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt
<details><summary>Creation de la BBD postgres finops et modification du fichier config.py  "DATABASE_URL=postgresql://postgres:motdepasse@localhost:5432/finops"</summary>
</details>
alembic upgrade head
python scripts/seed_data.py
uvicorn main:app --reload