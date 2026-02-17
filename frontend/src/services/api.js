const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiService {
  // Upload resume and parse with AI
  async uploadResume(userId, file) {
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch(`${API_URL}/upload-resume/${userId}`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error uploading resume:', error);
      throw error;
    }
  }

  // Analyze career path and generate roadmap
  async analyzeCareer(userId, targetRole) {
    try {
      const response = await fetch(`${API_URL}/analyze-career/${userId}?target_role=${encodeURIComponent(targetRole)}`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error analyzing career:', error);
      throw error;
    }
  }

  // Get available job roles
  async getJobRoles() {
    try {
      const response = await fetch(`${API_URL}/job-roles`);
      
      if (!response.ok) {
        throw new Error(`Failed to get job roles: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error getting job roles:', error);
      throw error;
    }
  }

  // Test database connection
  async testConnection() {
    try {
      const response = await fetch(`${API_URL}/test-db`);
      return await response.json();
    } catch (error) {
      console.error('Error testing connection:', error);
      throw error;
    }
  }

  // Get trending skills
  async getTrendingSkills() {
    try {
      const response = await fetch(`${API_URL}/community/trending-skills`);
      return await response.json();
    } catch (error) {
      console.error('Error getting trending skills:', error);
      throw error;
    }
  }

  // Get active users learning
  async getActiveUsers() {
    try {
      const response = await fetch(`${API_URL}/community/active-learning`);
      return await response.json();
    } catch (error) {
      console.error('Error getting active users:', error);
      throw error;
    }
  }

  // Get popular roles
  async getPopularRoles() {
    try {
      const response = await fetch(`${API_URL}/community/popular-roles`)
      return await response.json()
    } catch (error) {
      console.error('Error getting popular roles:', error)
      throw error
    }
  }

  // Update user profile (name/email)
  async updateProfile(userId, payload) {
    try {
      const name = payload?.name ?? ''
      const email = payload?.email ?? ''

      const url = new URL(`${API_URL}/profile/${encodeURIComponent(userId)}`)
      url.searchParams.set('name', name)
      url.searchParams.set('email', email)

      const response = await fetch(url.toString(), {
        method: 'POST',
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail || `Failed to update profile: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error updating profile:', error)
      throw error
    }
  }

  // Get user's career analysis progress
  async getProgress(userId) {
    try {
      const response = await fetch(`${API_URL}/profile/${encodeURIComponent(userId)}/progress`)

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.detail || `Failed to fetch progress: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching progress:', error)
      throw error
    }
  }

  async authWithGoogle(credential) {
    try {
      const response = await fetch(`${API_URL}/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ credential }),
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.detail || `Google login failed: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error logging in with Google:', error)
      throw error
    }
  }

  // Register new user
  async registerUser(userData) {
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.detail || `Registration failed: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error registering user:', error)
      throw error
    }
  }

  // Login user
  async loginUser(userData) {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.detail || `Login failed: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error logging in:', error)
      throw error
    }
  }

  // Get user profile
  async getProfile(userId) {
    try {
      const response = await fetch(`${API_URL}/profile/${encodeURIComponent(userId)}`)

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.detail || `Failed to fetch profile: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching profile:', error)
      throw error
    }
  }

  // Get user's latest resume
  async getLatestResume(userId) {
    try {
      const response = await fetch(`${API_URL}/resume/latest/${encodeURIComponent(userId)}`)

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.detail || `Failed to fetch resume: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching latest resume:', error)
      throw error
    }
  }
}

export default new ApiService();
