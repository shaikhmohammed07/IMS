<?php
header('Content-Type: application/json');
require 'db.php';

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(["error" => "Invalid JSON data received"]);
    exit;
}

$id = $conn->real_escape_string($data['id']);
$dueDate = $conn->real_escape_string($data['dueDate']);
$status = $conn->real_escape_string($data['status']);
$amount = $conn->real_escape_string($data['amount']);
$avatar = $conn->real_escape_string($data['avatar']);
$company = $conn->real_escape_string($data['company']);
$companyIcon = isset($data['companyIcon']) ? $conn->real_escape_string($data['companyIcon']) : '';
$customerName = $conn->real_escape_string($data['customerName']);
$advancePayment = $conn->real_escape_string($data['advancePayment']);
$subTotal = $conn->real_escape_string($data['subTotal']);
$total = $conn->real_escape_string($data['total']);
$balanceDue = $conn->real_escape_string($data['balanceDue']);

$sql = "INSERT INTO invoices (id, dueDate, status, amount, avatar, company, companyIcon, customerName, advance_payment, subTotal, total, balanceDue) 
        VALUES ('$id', '$dueDate', '$status', '$amount', '$avatar', '$company', '$companyIcon', '$customerName', '$advancePayment', '$subTotal', '$total', '$balanceDue')";

if ($conn->query($sql) === TRUE) {
    if (isset($data['items']) && is_array($data['items'])) {
        foreach ($data['items'] as $item) {
            $name = $conn->real_escape_string($item['name']);
            $val = $conn->real_escape_string($item['val']);
            $item_sql = "INSERT INTO invoice_items (invoice_id, name, val) VALUES ('$id', '$name', '$val')";
            $conn->query($item_sql);
        }
    }
    echo json_encode(["status" => "success", "message" => "Invoice created"]);
} else {
    echo json_encode(["error" => "Error creating invoice: " . $conn->error]);
}

$conn->close();
?>
