<?php
header('Content-Type: application/json');
require 'db.php';

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(["error" => "Invalid JSON data received"]);
    exit;
}

$id             = $conn->real_escape_string($data['id'] ?? '');
$dueDate        = $conn->real_escape_string($data['dueDate'] ?? '');
$status         = $conn->real_escape_string($data['status'] ?? 'Unsent');
$amount         = $conn->real_escape_string($data['amount'] ?? '0.00');
$avatar         = $conn->real_escape_string($data['avatar'] ?? '');
$company        = $conn->real_escape_string($data['company'] ?? '');
$companyIcon    = $conn->real_escape_string($data['companyIcon'] ?? '');
$customerName   = $conn->real_escape_string($data['customerName'] ?? '');
$advancePayment = $conn->real_escape_string($data['advancePayment'] ?? '₹0.00');
$subTotal       = $conn->real_escape_string($data['subTotal'] ?? '₹0.00');
$total          = $conn->real_escape_string($data['total'] ?? '₹0.00');
$balanceDue     = $conn->real_escape_string($data['balanceDue'] ?? '₹0.00');

$sql = "INSERT INTO invoices (id, dueDate, status, amount, avatar, company, companyIcon, customerName, advance_payment, subTotal, total, balanceDue) 
        VALUES ('$id', '$dueDate', '$status', '$amount', '$avatar', '$company', '$companyIcon', '$customerName', '$advancePayment', '$subTotal', '$total', '$balanceDue')";

if ($conn->query($sql) === TRUE) {
    if (isset($data['items']) && is_array($data['items'])) {
        foreach ($data['items'] as $item) {
            $name       = $conn->real_escape_string($item['name'] ?? '');
            $val        = $conn->real_escape_string($item['val'] ?? '₹0.00');  // line total (unit_price × qty)
            $qty        = isset($item['qty']) ? intval($item['qty']) : 1;
            $unit_price = isset($item['unit_price']) ? floatval($item['unit_price']) : 0;
            $item_sql   = "INSERT INTO invoice_items (invoice_id, name, unit_price, val, qty)
                           VALUES ('$id', '$name', '$unit_price', '$val', '$qty')";
            if (!$conn->query($item_sql)) {
                // Log item insert errors but don't abort the whole invoice
                error_log('Item insert error: ' . $conn->error);
            }
        }
    }
    echo json_encode(["status" => "success", "message" => "Invoice created"]);
} else {
    echo json_encode(["error" => "Error creating invoice: " . $conn->error]);
}

$conn->close();
?>
