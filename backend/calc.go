package main

import (
	"fmt"
	"strconv"
)

type CartItem struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Price     int    `json:"price"`
	PriceText string `json:"priceText"`
	Quantity  int    `json:"quantity"`
	Sum       int    `json:"sum"`
	SumText   string `json:"sumText"`
}

func FormatPrice(price int) string {
	digits := strconv.Itoa(price)
	result := ""
	for i, digit := range digits {
		if i > 0 && (len(digits)-i)%3 == 0 {
			result += " "
		}
		result += string(digit)
	}
	return result + " ₽"
}

func CalculateItemSum(price, quantity int) int {
	return price * quantity
}

func CalculateCartCount(items []CartItem) int {
	count := 0
	for _, item := range items {
		count += item.Quantity
	}
	return count
}

func CalculateCartTotal(items []CartItem) int {
	total := 0
	for _, item := range items {
		total += CalculateItemSum(item.Price, item.Quantity)
	}
	return total
}

func CalculateDiscountPercent(total int) int {
	if total >= 10000 {
		return 10
	}
	if total >= 5000 {
		return 5
	}
	return 0
}

func CalculateDiscount(price, discountPercent int) int {
	return price * discountPercent / 100
}

func CalculateFinalPrice(price, discountPercent int) int {
	return price - CalculateDiscount(price, discountPercent)
}

func PluralizeGoods(count int) string {
	lastTwo := count % 100
	last := count % 10
	if lastTwo >= 11 && lastTwo <= 14 {
		return "товаров"
	}
	if last == 1 {
		return "товар"
	}
	if last >= 2 && last <= 4 {
		return "товара"
	}
	return "товаров"
}

func CreateCartSummary(count, finalPrice int) string {
	if count == 0 {
		return "Корзина пуста."
	}
	return fmt.Sprintf("%d %s на сумму %s.", count, PluralizeGoods(count), FormatPrice(finalPrice))
}
