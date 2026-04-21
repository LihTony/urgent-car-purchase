#!/bin/bash

# Скрипт для настройки структуры папок изображений
# Использование: bash setup-images.sh

echo "🖼️  Настройка структуры папок для изображений..."

# Создание папок
mkdir -p images/testimonials
mkdir -p images/cars
mkdir -p images/icons

echo "✅ Папки созданы:"
echo "   - images/"
echo "   - images/testimonials/"
echo "   - images/cars/"
echo "   - images/icons/"

# Создание README файлов в каждой папке
cat > images/README.md << 'EOF'
# Папка изображений

## Структура:
- `/testimonials/` - фото клиентов для отзывов
- `/cars/` - фото автомобилей
- `/icons/` - иконки, логотипы, favicon

## Необходимые файлы:
- hero-bg.jpg (1920x1080px) - фоновое изображение для главной секции
- testimonials/client1.jpg (150x150px)
- testimonials/client2.jpg (150x150px)
- testimonials/client3.jpg (150x150px)
- icons/favicon-32x32.png
- icons/favicon-16x16.png
- icons/apple-touch-icon.png

См. IMAGES-GUIDE.md для подробных инструкций.
EOF

cat > images/testimonials/README.md << 'EOF'
# Фото клиентов

Разместите здесь фотографии клиентов для отзывов:
- client1.jpg (150x150px)
- client2.jpg (150x150px)
- client3.jpg (150x150px)

Требования:
- Размер: 150x150px (квадрат)
- Формат: JPG
- Качество: 90%
- Размер файла: < 50KB
EOF

cat > images/cars/README.md << 'EOF'
# Фото автомобилей

Разместите здесь фотографии автомобилей (опционально):
- sedan.jpg
- suv.jpg
- damaged.jpg
- truck.jpg

Требования:
- Размер: 800x600px
- Формат: JPG
- Качество: 80%
EOF

cat > images/icons/README.md << 'EOF'
# Иконки и логотипы

Разместите здесь:
- favicon-32x32.png
- favicon-16x16.png
- apple-touch-icon.png (180x180px)
- logo.png или logo.svg (опционально)

Можно сгенерировать на https://favicon.io/
EOF

echo ""
echo "📝 README файлы созданы в каждой папке"
echo ""
echo "🔗 Следующие шаги:"
echo "1. Откройте IMAGES-GUIDE.md для инструкций"
echo "2. Скачайте изображения по ссылкам из гайда"
echo "3. Разместите файлы в соответствующие папки"
echo "4. Переименуйте index-with-images.html в index.html"
echo ""
echo "✨ Готово! Структура папок создана."