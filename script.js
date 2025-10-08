// GitHub Profile Search Application
class GitHubProfileApp {
  constructor() {
    this.apiBase = 'https://api.github.com';
    this.currentUser = null;
    this.initializeEventListeners();
  }

  // Initialize event listeners
  initializeEventListeners() {
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    this.suggestionsBox = document.getElementById('searchSuggestions');
    this.activeSuggestion = -1;

    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = searchInput.value.trim();
      if (username) {
        this.searchUser(username);
      }
    });

    // Allow Enter key to trigger search
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        searchForm.dispatchEvent(new Event('submit'));
      }
    });

    // Suggestions: debounce input and fetch
    searchInput.addEventListener('input', this.debounce(async (e) => {
      const q = e.target.value.trim();
      if (!q) {
        this.hideSuggestions();
        return;
      }
      await this.fetchSuggestions(q);
    }, 250));

    // Keyboard navigation for suggestions
    searchInput.addEventListener('keydown', (e) => {
      const list = this.suggestionsBox.querySelectorAll('.suggestion-item');
      if (!list.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.activeSuggestion = Math.min(this.activeSuggestion + 1, list.length - 1);
        this.updateSuggestionSelection(list);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.activeSuggestion = Math.max(this.activeSuggestion - 1, 0);
        this.updateSuggestionSelection(list);
      } else if (e.key === 'Enter') {
        // If a suggestion is active, choose it
        if (this.activeSuggestion >= 0 && list[this.activeSuggestion]) {
          e.preventDefault();
          list[this.activeSuggestion].click();
        }
      } else if (e.key === 'Escape') {
        this.hideSuggestions();
      }
    });
  }

  // Show loading state
  showLoading() {
    this.hideAllSections();
    document.getElementById('loading').style.display = 'block';
  }

  // Show error message
  showError(message = 'User not found. Please try a different username.') {
    this.hideAllSections();
    const errorElement = document.getElementById('errorMessage');
    errorElement.querySelector('p').textContent = message;
    errorElement.style.display = 'block';
  }

  // Hide all content sections
  hideAllSections() {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('errorMessage').style.display = 'none';
    document.getElementById('profileSection').style.display = 'none';
    document.getElementById('repositoriesSection').style.display = 'none';
  }

  // Show content sections
  showContentSections() {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('errorMessage').style.display = 'none';
    document.getElementById('profileSection').style.display = 'block';
    document.getElementById('repositoriesSection').style.display = 'block';
  }

  // Smooth scroll to results
  scrollToResults() {
    const profileSection = document.getElementById('profileSection');
    if (profileSection.style.display !== 'none') {
      profileSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }

  // Search for a GitHub user
  async searchUser(username, shouldScroll = true) {
    try {
      this.showLoading();
      
      // Fetch user data and repositories in parallel
      const [userResponse, reposResponse] = await Promise.all([
        fetch(`${this.apiBase}/users/${username}`),
        fetch(`${this.apiBase}/users/${username}/repos?sort=updated&per_page=6`)
      ]);

      if (!userResponse.ok) {
        if (userResponse.status === 404) {
          this.showError('User not found. Please check the username and try again.');
        } else if (userResponse.status === 403) {
          this.showError('API rate limit exceeded. Please try again later.');
        } else {
          this.showError('An error occurred while fetching user data. Please try again.');
        }
        return;
      }

      const userData = await userResponse.json();
      const reposData = await reposResponse.json();

      this.currentUser = userData;
      this.displayProfile(userData);
      this.displayRepositories(reposData, userData.login);
      this.showContentSections();

      // Smooth scroll to results after a short delay (only for user-initiated searches)
      if (shouldScroll) {
        setTimeout(() => {
          this.scrollToResults();
        }, 300);
      }

    } catch (error) {
      console.error('Error fetching user data:', error);
      this.showError('Network error. Please check your connection and try again.');
    }
  }

  // Display user profile information
  displayProfile(user) {
    try {
      // Update profile elements
      document.getElementById('profileAvatar').src = user.avatar_url || '';
      document.getElementById('profileAvatar').alt = `${user.login}'s avatar`;
      document.getElementById('profileName').textContent = user.name || user.login;
      document.getElementById('profileUsername').textContent = `@${user.login}`;
      document.getElementById('profileBio').textContent = user.bio || 'No bio available';
    
    // Update stats
    document.getElementById('followersCount').textContent = this.formatNumber(user.followers);
    document.getElementById('followingCount').textContent = this.formatNumber(user.following);
    
    // Handle location (show/hide based on availability)
    const locationStat = document.getElementById('locationStat');
    const locationValue = document.getElementById('locationValue');
    
    if (user.location) {
      locationValue.textContent = user.location;
      locationStat.style.display = 'flex';
    } else {
      locationStat.style.display = 'none';
    }

      // Profile section will be shown by showContentSections()
    } catch (error) {
      console.error('Error displaying profile:', error);
      this.showError('Error displaying profile data. Please try again.');
    }
  }

  // Display user repositories
  displayRepositories(repos, username) {
    const repositoriesGrid = document.getElementById('repositoriesGrid');
    const viewAllLink = document.getElementById('viewAllLink');
    
    // Update "View all repositories" link
    viewAllLink.href = `https://github.com/${username}?tab=repositories`;
    
    // Clear existing repositories
    repositoriesGrid.innerHTML = '';
    
    if (repos.length === 0) {
      repositoriesGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; color: #8b949e; padding: 2rem;">
          No public repositories found.
        </div>
      `;
    } else {
      repos.forEach(repo => {
        const repoCard = this.createRepositoryCard(repo);
        repositoriesGrid.appendChild(repoCard);
      });
    }
    
    // Repositories section will be shown by showContentSections()
  }

  // Create a repository card element
  createRepositoryCard(repo) {
    const card = document.createElement('a');
    card.className = 'repository-card';
    card.href = repo.html_url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    
    // Format the updated date
    const updatedDate = new Date(repo.updated_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    
    card.innerHTML = `
      <div class="repo-header">
        <h4 class="repo-name">${repo.name}</h4>
        <div class="repo-stars">
          <img src="resources/Star.svg" alt="Stars" class="star-icon" />
          <span>${this.formatNumber(repo.stargazers_count)}</span>
        </div>
      </div>
      <p class="repo-description">
        ${repo.description || 'No description available'}
      </p>
      <div class="repo-footer">
        ${repo.language ? `
          <div class="repo-language">
            <span class="language-dot" style="background-color: ${this.getLanguageColor(repo.language)}"></span>
            <span>${repo.language}</span>
          </div>
        ` : ''}
        <span>Updated ${updatedDate}</span>
      </div>
    `;
    
    return card;
  }

  // Format numbers (e.g., 1000 -> 1k)
  formatNumber(num) {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  }

  // Get color for programming language
  getLanguageColor(language) {
    const colors = {
      'JavaScript': '#f1e05a',
      'TypeScript': '#2b7489',
      'Python': '#3572A5',
      'Java': '#b07219',
      'C++': '#f34b7d',
      'C': '#555555',
      'C#': '#239120',
      'PHP': '#4F5D95',
      'Ruby': '#701516',
      'Go': '#00ADD8',
      'Rust': '#dea584',
      'Swift': '#ffac45',
      'Kotlin': '#F18E33',
      'Dart': '#00B4AB',
      'HTML': '#e34c26',
      'CSS': '#1572B6',
      'Vue': '#2c3e50',
      'React': '#61DAFB',
      'Angular': '#DD0031',
      'Shell': '#89e051',
      'PowerShell': '#012456',
      'Dockerfile': '#384d54',
      'YAML': '#cb171e',
      'JSON': '#292929',
      'Markdown': '#083fa1'
    };
    
    return colors[language] || '#58a6ff';
  }
}

// Debounce helper
GitHubProfileApp.prototype.debounce = function(fn, wait) {
  let t = null;
  return function(...args) {
    if (t) clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), wait);
  };
};

// Fetch suggestions from GitHub Search API
GitHubProfileApp.prototype.fetchSuggestions = async function(query) {
  try {
    const res = await fetch(`${this.apiBase}/search/users?q=${encodeURIComponent(query)}+in:login&per_page=6`);
    if (!res.ok) return this.hideSuggestions();
    const data = await res.json();
    this.renderSuggestions(data.items || []);
  } catch (err) {
    console.error('Error fetching suggestions', err);
    this.hideSuggestions();
  }
};

GitHubProfileApp.prototype.renderSuggestions = function(items) {
  this.activeSuggestion = -1;
  if (!items || items.length === 0) return this.hideSuggestions();

  const list = document.createElement('div');
  list.className = 'suggestion-list';

  items.forEach(user => {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    item.setAttribute('role', 'option');
    item.innerHTML = `
      <img src="${user.avatar_url}" alt="${user.login} avatar" class="suggestion-avatar" />
      <div class="suggestion-info">
        <div class="suggestion-name">${user.login}</div>
        <div class="suggestion-username">@${user.login}</div>
      </div>
    `;

    item.addEventListener('click', (e) => {
      // set input value and trigger full search
      const input = document.getElementById('searchInput');
      input.value = user.login;
      this.hideSuggestions();
      // call searchUser with scroll
      this.searchUser(user.login, true);
    });

    list.appendChild(item);
  });

  this.suggestionsBox.innerHTML = '';
  this.suggestionsBox.appendChild(list);
  this.suggestionsBox.hidden = false;
};

GitHubProfileApp.prototype.hideSuggestions = function() {
  if (!this.suggestionsBox) return;
  this.suggestionsBox.innerHTML = '';
  this.suggestionsBox.hidden = true;
  this.activeSuggestion = -1;
};

GitHubProfileApp.prototype.updateSuggestionSelection = function(list) {
  list.forEach((el, idx) => {
    if (idx === this.activeSuggestion) {
      el.setAttribute('aria-selected', 'true');
      el.scrollIntoView({ block: 'nearest' });
    } else {
      el.removeAttribute('aria-selected');
    }
  });
};

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const app = new GitHubProfileApp();

  // Load GitHub's profile by default (without scrolling)
  app.searchUser('github', false);
});

// Add some demo functionality for testing
window.searchDemoUser = function(username) {
  const searchInput = document.getElementById('searchInput');
  searchInput.value = username;
  document.getElementById('searchForm').dispatchEvent(new Event('submit'));
};

// Add smooth scrolling to results
function scrollToResults() {
  const profileSection = document.getElementById('profileSection');
  if (profileSection.style.display !== 'none') {
    profileSection.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}

// Add keyboard navigation support
document.addEventListener('keydown', (e) => {
  // Focus search input when pressing '/' key
  if (e.key === '/' && !e.target.matches('input, textarea')) {
    e.preventDefault();
    document.getElementById('searchInput').focus();
  }

  // Clear search when pressing Escape
  if (e.key === 'Escape') {
    const searchInput = document.getElementById('searchInput');
    if (document.activeElement === searchInput) {
      searchInput.blur();
    }
  }
});

// Add click-to-copy functionality for username
document.addEventListener('DOMContentLoaded', () => {
  const profileUsername = document.getElementById('profileUsername');

  profileUsername.addEventListener('click', async () => {
    if (profileUsername.textContent) {
      try {
        await navigator.clipboard.writeText(profileUsername.textContent);

        // Show feedback
        const originalText = profileUsername.textContent;
        profileUsername.textContent = 'Copied!';
        profileUsername.style.color = '#2ea043';

        setTimeout(() => {
          profileUsername.textContent = originalText;
          profileUsername.style.color = '#58a6ff';
        }, 1000);
      } catch (err) {
        console.log('Failed to copy username');
      }
    }
  });

  // Add tooltip-like behavior
  profileUsername.title = 'Click to copy username';
  profileUsername.style.cursor = 'pointer';
});
