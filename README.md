# 🏨 LodgeSmart - Smart Lodging Booking Website

A modern, responsive lodging booking website built with HTML, CSS, and JavaScript. Features a clean, mobile-first design with dark mode support and a complete booking flow.

## ✨ Features

### 🏠 Homepage
- **Hero Section**: Eye-catching landing area with search functionality
- **Featured Rooms**: Showcase of available rooms with images and pricing
- **Services Section**: Highlight of hotel amenities and services
- **Testimonials**: Guest reviews with star ratings
- **Contact Form**: Interactive contact form with validation

### 🔍 Search & Filter
- **Date Selection**: Check-in and check-out date pickers
- **Guest Count**: Dropdown for number of guests
- **Room Filtering**: Automatic filtering based on guest capacity
- **Real-time Search**: Instant results as you type

### 📖 Room Details
- **Photo Gallery**: Interactive image carousel with thumbnails
- **Detailed Information**: Comprehensive room descriptions and amenities
- **Pricing Calculator**: Dynamic pricing based on nights and dates
- **Booking Integration**: Direct booking from room details

### 📅 Booking Flow
- **Guest Information**: Complete guest details form
- **Payment Simulation**: Mock payment processing with validation
- **Booking Summary**: Real-time price calculation and summary
- **Confirmation**: Success page with booking details

### 🎨 Design Features
- **Responsive Design**: Mobile-first approach with breakpoints
- **Dark Mode**: Toggle between light and dark themes
- **Modern UI**: Clean, professional design with smooth animations
- **Accessibility**: Proper contrast ratios and keyboard navigation

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No server required - runs entirely in the browser

### Installation
1. Download or clone the project files
2. Open `index.html` in your web browser
3. That's it! The website is ready to use

### File Structure
```
LodgeSmart/
├── index.html              # Homepage
├── room-details.html       # Room details page
├── booking.html           # Booking form page
├── confirmation.html      # Booking confirmation page
├── styles.css            # Main stylesheet
├── script.js             # JavaScript functionality
└── README.md             # This file
```

## 🎯 How to Use

### 1. Browse Rooms
- Visit the homepage to see featured rooms
- Use the search form to filter by dates and guests
- Click "View Details" on any room card

### 2. View Room Details
- Browse through room photos using the thumbnail gallery
- Read about amenities and room features
- Use the booking form to select dates and guests
- Click "Book Now" to proceed to booking

### 3. Complete Booking
- Fill in your personal information
- Choose a payment method
- Enter payment details (simulated)
- Review your booking summary
- Click "Confirm Booking"

### 4. Confirmation
- View your booking confirmation
- Print or save the confirmation details
- Access special offers and next steps

## 🛠️ Technical Details

### Technologies Used
- **HTML5**: Semantic markup and modern structure
- **CSS3**: Flexbox, Grid, custom properties, animations
- **JavaScript (ES6+)**: Modern JavaScript with modules
- **Font Awesome**: Icons and visual elements
- **Google Fonts**: Inter font family

### Key Features
- **Local Storage**: Saves theme preference and booking data
- **Form Validation**: Client-side validation for all forms
- **Responsive Images**: Optimized images with lazy loading
- **Smooth Animations**: CSS transitions and JavaScript animations
- **Error Handling**: Graceful error handling and user feedback

### Browser Support
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 🎨 Customization

### Colors
The website uses CSS custom properties for easy theming:
```css
:root {
    --primary-color: #2563eb;
    --secondary-color: #64748b;
    --accent-color: #f59e0b;
    /* ... more variables */
}
```

### Room Data
Add or modify rooms in the `loadRoomsData()` function in `script.js`:
```javascript
roomsData = [
    {
        id: 1,
        title: "Your Room Name",
        description: "Room description",
        price: 299,
        image: "image-url",
        // ... more properties
    }
];
```

### Styling
Modify `styles.css` to customize:
- Colors and themes
- Typography
- Layout and spacing
- Animations and transitions

## 📱 Mobile Features

- **Touch-friendly**: Large buttons and touch targets
- **Responsive Images**: Optimized for different screen sizes
- **Mobile Navigation**: Hamburger menu for small screens
- **Gesture Support**: Swipe gestures for image galleries

## 🔒 Security Notes

- **No Real Payments**: This is a demo with simulated payment processing
- **Client-side Only**: All data is stored locally in the browser
- **No Backend**: No server-side processing or data storage

## 🚀 Future Enhancements

Potential features for future development:
- Backend integration with real payment processing
- User accounts and booking history
- Real-time availability checking
- Multi-language support
- Advanced filtering options
- Email notifications
- Calendar integration

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you have any questions or need help, please:
1. Check the documentation above
2. Review the code comments
3. Open an issue on the project repository

---

**Built with ❤️ for modern web development**
