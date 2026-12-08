<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json; charset=utf-8");

$yemekler = [
    ["id" => 1, "ad" => "Pizza", "fiyat" => 250],
    ["id" => 2, "ad" => "Hamburger", "fiyat" => 200],
    ["id" => 3, "ad" => "Makarna", "fiyat" => 180],
];

echo json_encode($yemekler);