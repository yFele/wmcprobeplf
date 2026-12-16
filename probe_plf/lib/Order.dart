class Order {
  final int? id;
  final String pizza;
  final bool cheese;
  final int qty;
  final DateTime date;
  final double price;

  Order({
    required this.id,
    required this.pizza,
    required this.cheese,
    required this.qty,
    required this.date,
    required this.price,
  });

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'pizza': pizza,
      'cheese': cheese,
      'qty': qty,
      'date': date,
      'price': price,
    };
  }
  factory Order.fromJson(Map<String, dynamic> json) {
 return Order(
 id: json['id'],
 pizza: json['pizza'],
 cheese: json['cheese'],
 qty: json['qty'],
 date: json['date'],
 price: json['price'],
 );
}

}
