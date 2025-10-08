# GitHub Profile Search Application

A responsive web application that allows users to search for GitHub profiles and explore user information and repositories.

## Features

### 🔍 **User Search**
- Search for any GitHub user by username
- Real-time API integration with GitHub REST API
- Error handling for invalid usernames and API limits

### 👤 **Profile Display**
- User avatar, name, and bio
- Follower and following counts
- Location information (when available)
- Click-to-copy username functionality

### 📚 **Repository Showcase**
- Display of user's most recent repositories (up to 6)
- Repository name, description, and star count
- Programming language indicators with color coding
- Last updated timestamps
- Direct links to repositories on GitHub

### 📱 **Responsive Design**
- Mobile-first approach
- Optimized for desktop (1350px), tablet (1024px), and mobile (412px)
- Smooth animations and transitions
- Loading states and error handling

### ⚡ **Interactive Features**
- Smooth scrolling to results
- Keyboard navigation support (press '/' to focus search)
- Hover effects and visual feedback
- Repository cards open in new tabs

## Technologies Used

- **HTML5** - Semantic markup and accessibility
- **CSS3** - Modern styling with Flexbox and Grid
- **JavaScript (ES6+)** - API integration and interactivity
- **GitHub REST API** - Data source for user profiles and repositories

## API Endpoints Used

- `GET /users/{username}` - Fetch user profile data
- `GET /users/{username}/repos` - Fetch user repositories

## How to Use

1. **Open the Application**
   - Open `index.html` in a web browser
   - Or serve it through a local web server

2. **Search for a User**
   - Enter a GitHub username in the search field
   - Press Enter or click the Search button
   - Wait for the results to load

3. **Explore the Profile**
   - View user information and statistics
   - Click on the username to copy it
   - Scroll down to see repositories

4. **Browse Repositories**
   - Click on any repository card to open it on GitHub
   - View repository details like language and stars
   - Use "View all repositories" link to see more

## Keyboard Shortcuts

- **/** - Focus the search input
- **Enter** - Submit search
- **Escape** - Blur search input

## Error Handling

The application handles various error scenarios:
- User not found (404)
- API rate limit exceeded (403)
- Network connectivity issues
- Invalid API responses

## Browser Compatibility

- Modern browsers with ES6+ support
- Chrome, Firefox, Safari, Edge
- Mobile browsers on iOS and Android

## Performance Features

- Parallel API requests for user data and repositories
- Efficient DOM manipulation
- Optimized images and assets
- Minimal external dependencies

## Demo Users to Try

- `octocat` - GitHub's mascot account
- `torvalds` - Linus Torvalds
- `gaearon` - Dan Abramov (React team)
- `sindresorhus` - Sindre Sorhus
- `addyosmani` - Addy Osmani (Google)

## File Structure

```
github-profile-master/
├── index.html          # Main HTML file
├── styles.css          # CSS styles and responsive design
├── script.js           # JavaScript functionality
├── resources/          # Images and icons
│   ├── Search.svg
│   ├── Star.svg
│   ├── Nesting.svg
│   ├── Chield_alt.svg
│   └── hero-image-github-profile.jpg
└── design/             # Design references
    ├── Desktop_1350px.jpg
    ├── Tablet_1024px.jpg
    └── Mobile_412px.jpg
```

## Development Notes

- The application uses the GitHub REST API without authentication
- Rate limiting applies (60 requests per hour for unauthenticated requests)
- All external links open in new tabs for better UX
- Responsive design follows mobile-first principles
- Accessibility features include proper ARIA labels and semantic HTML

## Future Enhancements

- GitHub authentication for higher rate limits
- Repository search and filtering
- User comparison features
- Dark/light theme toggle
- Bookmark favorite profiles
- Export profile data

---

Built as part of the devChallenges.io GitHub Profile challenge.
