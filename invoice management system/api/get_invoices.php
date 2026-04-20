<?php
header('Content-Type: application/json');
require 'db.php';

$query = "SELECT * FROM invoices ORDER BY created_at DESC";
$result = $conn->query($query);

$invoices = [];

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $invoice_id = $row['id'];
        
        $item_query = "SELECT name, unit_price, val, qty FROM invoice_items WHERE invoice_id = '$invoice_id'";
        $item_result = $conn->query($item_query);
        
        $items = [];
        if ($item_result) {
            while($item_row = $item_result->fetch_assoc()) {
                $items[] = $item_row;
            }
        }
        
        $row['items'] = $items;
        $invoices[] = $row;
    }
}

echo json_encode($invoices);
$conn->close();
?>
