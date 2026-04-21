#!/usr/bin/env python3
"""
Простой HTTP сервер для тестирования сайта автовыкупа
Запуск: python3 server.py
Сайт будет доступен по адресу: http://localhost:8000
"""

import http.server
import socketserver
import os
import json
from urllib.parse import urlparse, parse_qs

class AutoBuyoutHandler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        """Обработка POST запросов от форм"""
        parsed_path = urlparse(self.path)
        
        if parsed_path.path == '/api/forms/evaluation':
            self.handle_evaluation_form()
        elif parsed_path.path == '/api/forms/callback':
            self.handle_callback_form()
        else:
            self.send_error(404, "Not Found")
    
    def handle_evaluation_form(self):
        """Обработка формы оценки автомобиля"""
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            form_data = json.loads(post_data.decode('utf-8'))
            
            # Логирование данных формы
            print(f"Получена заявка на оценку: {form_data}")
            
            # Имитация обработки
            response = {
                "success": True,
                "message": "Заявка принята! Мы свяжемся с вами в течение 5 минут.",
                "estimated_price": self.calculate_estimated_price(form_data),
                "request_id": f"REQ-{hash(str(form_data)) % 10000:04d}"
            }
            
            self.send_json_response(response)
            
        except Exception as e:
            print(f"Ошибка обработки формы оценки: {e}")
            self.send_error_response("Ошибка обработки заявки")
    
    def handle_callback_form(self):
        """Обработка формы обратного звонка"""
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            form_data = json.loads(post_data.decode('utf-8'))
            
            # Логирование данных формы
            print(f"Получен запрос на обратный звонок: {form_data}")
            
            response = {
                "success": True,
                "message": "Спасибо! Мы перезвоним вам в ближайшее время.",
                "request_id": f"CALL-{hash(str(form_data)) % 10000:04d}"
            }
            
            self.send_json_response(response)
            
        except Exception as e:
            print(f"Ошибка обработки формы обратного звонка: {e}")
            self.send_error_response("Ошибка обработки заявки")
    
    def calculate_estimated_price(self, form_data):
        """Простой расчет примерной стоимости автомобиля"""
        try:
            year = int(form_data.get('год', 2000))
            current_year = 2024
            age = current_year - year
            
            # Базовые цены по маркам (в USD)
            base_prices = {
                'toyota': 15000,
                'volkswagen': 12000,
                'bmw': 20000,
                'mercedes': 25000,
                'audi': 22000,
                'skoda': 10000,
                'hyundai': 8000,
                'kia': 8000,
                'ford': 9000,
                'opel': 7000,
                'renault': 8000,
                'peugeot': 8000,
                'nissan': 10000,
                'mazda': 12000,
                'honda': 13000
            }
            
            brand = form_data.get('марка', '').lower()
            base_price = base_prices.get(brand, 10000)
            
            # Учитываем возраст автомобиля
            depreciation = min(age * 0.1, 0.8)  # Максимум 80% амортизации
            estimated_price = int(base_price * (1 - depreciation))
            
            return f"${estimated_price:,} - ${int(estimated_price * 1.2):,}"
            
        except:
            return "$5,000 - $15,000"
    
    def send_json_response(self, data):
        """Отправка JSON ответа"""
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With')
        self.end_headers()
        
        response_json = json.dumps(data, ensure_ascii=False)
        self.wfile.write(response_json.encode('utf-8'))
    
    def send_error_response(self, message):
        """Отправка ошибки"""
        self.send_response(400)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        error_response = json.dumps({
            "success": False,
            "error": message
        }, ensure_ascii=False)
        self.wfile.write(error_response.encode('utf-8'))
    
    def do_OPTIONS(self):
        """Обработка CORS preflight запросов"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With')
        self.end_headers()

def run_server(port=8000):
    """Запуск сервера"""
    try:
        with socketserver.TCPServer(("", port), AutoBuyoutHandler) as httpd:
            print(f"🚗 Сервер автовыкупа запущен на порту {port}")
            print(f"📱 Откройте в браузере: http://localhost:{port}")
            print(f"📋 Тестовая страница: http://localhost:{port}/test.html")
            print("⏹️  Для остановки нажмите Ctrl+C")
            print("-" * 50)
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Сервер остановлен")
    except OSError as e:
        if e.errno == 48:  # Address already in use
            print(f"❌ Порт {port} уже используется. Попробуйте другой порт:")
            print(f"   python3 server.py {port + 1}")
        else:
            print(f"❌ Ошибка запуска сервера: {e}")

if __name__ == "__main__":
    import sys
    
    # Проверяем, передан ли порт в аргументах
    port = 8000
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except ValueError:
            print("❌ Некорректный номер порта. Используется порт по умолчанию: 8000")
    
    run_server(port)