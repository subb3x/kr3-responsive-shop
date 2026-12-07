package main

import (
	"net/http"
	"slices"
	"strings"
)

type Suggestion struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	PriceText string `json:"priceText"`
}

var (
	latinKeys    = []rune("qwertyuiop[]asdfghjkl;'zxcvbnm,.")
	cyrillicKeys = []rune("йцукенгшщзхъфывапролджэячсмитьбю")
)

func normalize(text string) string {
	return strings.ReplaceAll(strings.ToLower(strings.TrimSpace(text)), "ё", "е")
}

func switchLayout(text string) string {
	return strings.Map(func(r rune) rune {
		if i := slices.Index(latinKeys, r); i >= 0 {
			return cyrillicKeys[i]
		}
		if i := slices.Index(cyrillicKeys, r); i >= 0 {
			return latinKeys[i]
		}
		return r
	}, text)
}

func prefixDistance(query, word []rune) int {
	row := make([]int, len(word)+1)
	for j := range row {
		row[j] = j
	}
	for i := 1; i <= len(query); i++ {
		diagonal := row[0]
		row[0] = i
		for j := 1; j <= len(word); j++ {
			cost := 1
			if query[i-1] == word[j-1] {
				cost = 0
			}
			diagonal, row[j] = row[j], min(row[j]+1, row[j-1]+1, diagonal+cost)
		}
	}
	return slices.Min(row)
}

func isSimilar(name, query string) bool {
	q := []rune(query)
	for _, word := range strings.Fields(name) {
		if prefixDistance(q, []rune(word)) <= len(q)/4 {
			return true
		}
	}
	return false
}

func search(w http.ResponseWriter, r *http.Request) {
	query := normalize(r.URL.Query().Get("q"))
	if query == "" {
		sendJSON(w, http.StatusOK, []Suggestion{})
		return
	}
	switched := switchLayout(query)

	rows, err := db.Query(`SELECT id, name, price FROM products ORDER BY name`)
	if err != nil {
		sendError(w, http.StatusInternalServerError, "Не удалось выполнить поиск.")
		return
	}
	defer rows.Close()

	exact := []Suggestion{}
	similar := []Suggestion{}
	for rows.Next() {
		var s Suggestion
		var price int
		rows.Scan(&s.ID, &s.Name, &price)
		s.PriceText = FormatPrice(price)
		name := normalize(s.Name)
		if strings.Contains(name, query) || strings.Contains(name, switched) {
			exact = append(exact, s)
		} else if isSimilar(name, query) || isSimilar(name, switched) {
			similar = append(similar, s)
		}
	}
	results := append(exact, similar...)
	sendJSON(w, http.StatusOK, results[:min(len(results), 5)])
}
