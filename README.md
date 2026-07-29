# House Price Predictor — End-to-End ML Web App

مشروع كامل للتنبؤ بأسعار العقارات، من تنضيف البيانات الخام لموقع فعلي يقدر يعرض السعر المتوقع.

## نظرة عامة

المشروع مبني على داتاسيت حقيقي (وسخ عمداً) لعقارات في الهند، وبيتكون من 3 أجزاء:

1. **Jupyter Notebook** — تنضيف البيانات، تدريب موديلين (Linear Regression + Random Forest)، تقييمهم، وتصدير أفضلهم.
2. **FastAPI Backend** — بيحمّل الموديل ويعرض API لعمل التوقعات.
3. **React Frontend** — فورم يدخل فيه المستخدم مواصفات العقار ويشوف السعر المتوقع.

## Tech Stack

- **Notebook / Model:** Python, pandas, scikit-learn (RandomForestRegressor, LinearRegression), matplotlib, seaborn
- **Backend:** FastAPI, Uvicorn, joblib, Pydantic
- **Frontend:** React, Vite

## هيكل المشروع

```
house-price-project/
├── house_price_model.ipynb   # النوتبوك: تنضيف + تدريب + تقييم + تصدير
├── backend/
│   ├── main.py                # FastAPI app
│   ├── requirements.txt
│   ├── house_price.pkl        # الموديل المدرّب (ناتج من النوتبوك)
│   └── locations.json         # قائمة المواقع المسموحة (ناتج من النوتبوك)
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       └── index.css
└── README.md
```

## الداتاسيت

**House Price** by Juhi Bhojani — [Kaggle link](https://www.kaggle.com/datasets/juhibhojani/house-price)

بيانات حقيقية عن عقارات في الهند (~187,000 صف)، فيها أعمدة نصية محتاجة تنضيف (السعر مكتوب كـ "42 Lac"، المساحة "1200 sqft"، الدور "3 out of 10"، وهكذا).

**تحميل الداتا:**
1. حملي الملف من اللينك فوق (يحتاج حساب Kaggle)
2. فكي الـ zip واحصلي على `house_prices.csv`
3. حطيه في نفس فولدر النوتبوك

## تشغيل المشروع

### 1. النوتبوك (اختياري — الموديل جاهز مسبقاً في `backend/house_price.pkl`)

```bash
pip install jupyter pandas numpy scikit-learn matplotlib seaborn joblib
jupyter notebook house_price_model.ipynb
```
شغّلي الخلايا بالترتيب من فوق لتحت. في الآخر هيتولد `house_price.pkl` و `locations.json`.

### 2. Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```
السيرفر هيشتغل على: `http://127.0.0.1:8000`
توثيق الـ API (Swagger): `http://127.0.0.1:8000/docs`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```
الموقع هيشتغل على: `http://localhost:5173`

**مهم:** لازم الـ Backend يبقى شغال قبل ما تفتحي الـ Frontend عشان الفورم يقدر يجيب السعر المتوقع.

## API Reference

### `GET /health`
بيتأكد إن السيرفر والموديل شغالين.
```json
{ "status": "ok" }
```

### `GET /locations`
بيرجع قائمة المواقع المسموحة (لملء الـ dropdown في الفورم).

### `POST /predict`
بياخد مواصفات العقار ويرجّع السعر المتوقع.

**مثال طلب:**
```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "location": "other",
    "carpet_area_sqft": 1200,
    "floor_num": 2,
    "bathroom": 2,
    "balcony": 1,
    "furnishing": "Semi-Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "East"
  }'
```

**مثال رد:**
```json
{ "predicted_price": 4801090.0 }
```

## أداء الموديل (Model Metrics)

اتدرب موديلين وتمت مقارنتهم على test set (20% من البيانات):

| Model | MAE | RMSE | R² |
|---|---|---|---|
| Linear Regression | _يُضاف بعد التشغيل_ | _يُضاف بعد التشغيل_ | _يُضاف بعد التشغيل_ |
| Random Forest (المُختار) | _يُضاف بعد التشغيل_ | _يُضاف بعد التشغيل_ | _يُضاف بعد التشغيل_ |

تم اختيار **Random Forest** كالموديل النهائي لأنه حقق أداء أفضل، بسبب قدرته على التقاط العلاقات غير الخطية بين المواصفات والسعر.

## ملاحظة توافق النسخ (Version Pinning)

الموديل اتحفظ بنسخة معينة من `scikit-learn`. لو حصل خطأ عند تحميل `.pkl`، تأكدي إن نسخة `scikit-learn` المتسطبة في `backend/requirements.txt` مطابقة للنسخة اللي دربتي بيها الموديل (تقدري تعرفيها بتشغيل `import sklearn; print(sklearn.__version__)`).

## Screenshots

_(ضيفي هنا سكرين شوت من الموقع وهو شغال وبيعرض السعر المتوقع)_
