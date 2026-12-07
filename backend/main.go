package main

import (
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"log"
	"net/http"
	"strings"
)

var db *sql.DB

type User struct {
	Login string `json:"login"`
	Name  string `json:"name"`
	Email string `json:"email"`
}

func main() {
	var err error
	db, err = openDB("shop.db")
	if err != nil {
		log.Fatal(err)
	}
	if err := seedProducts(db, "../js/products.js"); err != nil {
		log.Fatal(err)
	}

	http.HandleFunc("POST /api/register", register)
	http.HandleFunc("POST /api/login", login)
	http.HandleFunc("POST /api/logout", logout)
	http.HandleFunc("GET /api/profile", getProfile)
	http.HandleFunc("PUT /api/profile", updateProfile)
	http.HandleFunc("GET /api/cart", getCart)
	http.HandleFunc("POST /api/cart", addToCart)
	http.HandleFunc("PUT /api/cart/{id}", setQuantity)
	http.HandleFunc("DELETE /api/cart/{id}", removeFromCart)
	http.HandleFunc("GET /api/favorites", getFavorites)
	http.HandleFunc("PUT /api/favorites/{id}", addFavorite)
	http.HandleFunc("DELETE /api/favorites/{id}", removeFavorite)
	http.HandleFunc("GET /api/search", search)
	http.HandleFunc("OPTIONS /api/", func(w http.ResponseWriter, r *http.Request) {})

	site := http.FileServer(http.Dir(".."))
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/backend") || strings.HasPrefix(r.URL.Path, "/.") {
			http.NotFound(w, r)
			return
		}
		site.ServeHTTP(w, r)
	})

	log.Println("Сервер запущен: http://localhost:8080")
	log.Fatal(http.ListenAndServe("localhost:8080", allowCORS(http.DefaultServeMux)))
}

func allowCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE")
		next.ServeHTTP(w, r)
	})
}

func sendJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func sendError(w http.ResponseWriter, status int, message string) {
	sendJSON(w, status, map[string]string{"error": message})
}

// ---------- Авторизация ----------

func randomToken() string {
	bytes := make([]byte, 32)
	rand.Read(bytes)
	return hex.EncodeToString(bytes)
}

func hashPassword(password, salt string) string {
	key, _ := pbkdf2.Key(sha256.New, password, []byte(salt), 100_000, 32)
	return hex.EncodeToString(key)
}

func currentUser(w http.ResponseWriter, r *http.Request) (int64, bool) {
	token := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	var userID int64
	if err := db.QueryRow(`SELECT user_id FROM sessions WHERE token = ?`, token).Scan(&userID); err != nil {
		sendError(w, http.StatusUnauthorized, "Войдите в личный кабинет.")
		return 0, false
	}
	return userID, true
}

func startSession(w http.ResponseWriter, userID int64, user User) {
	token := randomToken()
	db.Exec(`INSERT INTO sessions (token, user_id) VALUES (?, ?)`, token, userID)
	sendJSON(w, http.StatusOK, map[string]any{"token": token, "user": user})
}

type Credentials struct {
	Login    string `json:"login"`
	Password string `json:"password"`
}

func register(w http.ResponseWriter, r *http.Request) {
	var c Credentials
	json.NewDecoder(r.Body).Decode(&c)
	c.Login = strings.TrimSpace(c.Login)
	if len([]rune(c.Login)) < 3 || len([]rune(c.Login)) > 40 {
		sendError(w, http.StatusBadRequest, "Логин должен содержать от 3 до 40 символов.")
		return
	}
	if len([]rune(c.Password)) < 6 {
		sendError(w, http.StatusBadRequest, "Пароль должен содержать не меньше 6 символов.")
		return
	}

	salt := randomToken()
	result, err := db.Exec(`INSERT INTO users (login, password_hash, salt, name) VALUES (?, ?, ?, ?)`,
		c.Login, hashPassword(c.Password, salt), salt, c.Login)
	if err != nil {
		sendError(w, http.StatusConflict, "Такой логин уже занят.")
		return
	}
	userID, _ := result.LastInsertId()
	startSession(w, userID, User{Login: c.Login, Name: c.Login})
}

func login(w http.ResponseWriter, r *http.Request) {
	var c Credentials
	json.NewDecoder(r.Body).Decode(&c)

	var userID int64
	var hash, salt string
	var user User
	err := db.QueryRow(`SELECT id, password_hash, salt, login, name, email FROM users WHERE login = ?`,
		strings.TrimSpace(c.Login)).Scan(&userID, &hash, &salt, &user.Login, &user.Name, &user.Email)
	if err != nil || hash != hashPassword(c.Password, salt) {
		sendError(w, http.StatusUnauthorized, "Неверный логин или пароль.")
		return
	}
	startSession(w, userID, user)
}

func logout(w http.ResponseWriter, r *http.Request) {
	token := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	db.Exec(`DELETE FROM sessions WHERE token = ?`, token)
	w.WriteHeader(http.StatusNoContent)
}

// ---------- Профиль ----------

func getProfile(w http.ResponseWriter, r *http.Request) {
	userID, ok := currentUser(w, r)
	if !ok {
		return
	}
	var user User
	db.QueryRow(`SELECT login, name, email FROM users WHERE id = ?`, userID).Scan(&user.Login, &user.Name, &user.Email)
	sendJSON(w, http.StatusOK, user)
}

func updateProfile(w http.ResponseWriter, r *http.Request) {
	userID, ok := currentUser(w, r)
	if !ok {
		return
	}
	var user User
	json.NewDecoder(r.Body).Decode(&user)
	user.Name = strings.TrimSpace(user.Name)
	user.Email = strings.TrimSpace(user.Email)
	if user.Name == "" {
		sendError(w, http.StatusBadRequest, "Введите имя.")
		return
	}
	if user.Email != "" && !strings.Contains(user.Email, "@") {
		sendError(w, http.StatusBadRequest, "Введите корректный e-mail.")
		return
	}
	db.Exec(`UPDATE users SET name = ?, email = ? WHERE id = ?`, user.Name, user.Email, userID)
	getProfile(w, r)
}

// ---------- Корзина ----------

func sendCart(w http.ResponseWriter, userID int64) {
	rows, err := db.Query(`SELECT p.id, p.name, p.price, c.quantity
		FROM cart_items c JOIN products p ON p.id = c.product_id
		WHERE c.user_id = ? ORDER BY p.name`, userID)
	if err != nil {
		sendError(w, http.StatusInternalServerError, "Не удалось загрузить корзину.")
		return
	}
	defer rows.Close()

	items := []CartItem{}
	for rows.Next() {
		var item CartItem
		rows.Scan(&item.ID, &item.Name, &item.Price, &item.Quantity)
		item.PriceText = FormatPrice(item.Price)
		item.Sum = CalculateItemSum(item.Price, item.Quantity)
		item.SumText = FormatPrice(item.Sum)
		items = append(items, item)
	}

	count := CalculateCartCount(items)
	total := CalculateCartTotal(items)
	percent := CalculateDiscountPercent(total)
	final := CalculateFinalPrice(total, percent)

	sendJSON(w, http.StatusOK, map[string]any{
		"items":           items,
		"count":           count,
		"totalText":       FormatPrice(total),
		"discountPercent": percent,
		"discountText":    FormatPrice(CalculateDiscount(total, percent)),
		"finalTotalText":  FormatPrice(final),
		"summary":         CreateCartSummary(count, final),
	})
}

type CartChange struct {
	ProductID string `json:"productId"`
	Quantity  int    `json:"quantity"`
}

func getCart(w http.ResponseWriter, r *http.Request) {
	if userID, ok := currentUser(w, r); ok {
		sendCart(w, userID)
	}
}

func addToCart(w http.ResponseWriter, r *http.Request) {
	userID, ok := currentUser(w, r)
	if !ok {
		return
	}
	var change CartChange
	json.NewDecoder(r.Body).Decode(&change)
	if change.Quantity < 1 || change.Quantity > 99 {
		sendError(w, http.StatusBadRequest, "Некорректное количество.")
		return
	}
	_, err := db.Exec(`INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
		ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = MIN(quantity + excluded.quantity, 99)`,
		userID, change.ProductID, change.Quantity)
	if err != nil {
		sendError(w, http.StatusBadRequest, "Такой игры нет в каталоге.")
		return
	}
	sendCart(w, userID)
}

func setQuantity(w http.ResponseWriter, r *http.Request) {
	userID, ok := currentUser(w, r)
	if !ok {
		return
	}
	var change CartChange
	json.NewDecoder(r.Body).Decode(&change)
	if change.Quantity < 1 || change.Quantity > 99 {
		sendError(w, http.StatusBadRequest, "Количество должно быть от 1 до 99.")
		return
	}
	db.Exec(`UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?`,
		change.Quantity, userID, r.PathValue("id"))
	sendCart(w, userID)
}

func removeFromCart(w http.ResponseWriter, r *http.Request) {
	userID, ok := currentUser(w, r)
	if !ok {
		return
	}
	db.Exec(`DELETE FROM cart_items WHERE user_id = ? AND product_id = ?`, userID, r.PathValue("id"))
	sendCart(w, userID)
}

func sendFavorites(w http.ResponseWriter, userID int64) {
	rows, err := db.Query(`SELECT product_id FROM favorites WHERE user_id = ?`, userID)
	if err != nil {
		sendError(w, http.StatusInternalServerError, "Не удалось загрузить избранное.")
		return
	}
	defer rows.Close()

	ids := []string{}
	for rows.Next() {
		var id string
		rows.Scan(&id)
		ids = append(ids, id)
	}
	sendJSON(w, http.StatusOK, ids)
}

func getFavorites(w http.ResponseWriter, r *http.Request) {
	if userID, ok := currentUser(w, r); ok {
		sendFavorites(w, userID)
	}
}

func addFavorite(w http.ResponseWriter, r *http.Request) {
	userID, ok := currentUser(w, r)
	if !ok {
		return
	}
	_, err := db.Exec(`INSERT OR IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)`, userID, r.PathValue("id"))
	if err != nil {
		sendError(w, http.StatusBadRequest, "Такой игры нет в каталоге.")
		return
	}
	sendFavorites(w, userID)
}

func removeFavorite(w http.ResponseWriter, r *http.Request) {
	userID, ok := currentUser(w, r)
	if !ok {
		return
	}
	db.Exec(`DELETE FROM favorites WHERE user_id = ? AND product_id = ?`, userID, r.PathValue("id"))
	sendFavorites(w, userID)
}
