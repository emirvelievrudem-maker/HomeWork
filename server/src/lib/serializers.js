function serializeProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    price: row.price,
    imageUrl: row.image_url || '',
    badge: row.badge || null,
    createdAt: row.created_at,
  };
}

function serializeOrderItem(row) {
  return {
    id: row.id,
    productId: row.product_id,
    name: row.product_name,
    price: row.product_price,
    quantity: row.quantity,
    imageUrl: row.image_url || '',
  };
}

function serializeOrder(row, items = null) {
  const order = {
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    customer: {
      name: row.customer_name,
      phone: row.customer_phone,
      email: row.customer_email,
    },
    deliveryMethod: row.delivery_method,
    address: row.address || '',
    paymentMethod: row.payment_method,
    comment: row.comment || '',
    total: row.total,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  if (row.items_count !== undefined) {
    order.itemsCount = Number(row.items_count);
    order.unitsCount = Number(row.units_count || 0);
  }

  if (items) {
    order.items = items.map(serializeOrderItem);
  }

  return order;
}

module.exports = { serializeProduct, serializeOrder, serializeOrderItem };
