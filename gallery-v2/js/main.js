// Mobile Menu Toggle
document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.querySelector(".mobile-menu-btn");
  const nav = document.querySelector("nav");

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      nav.classList.toggle("active");
    });
  }

  // Set active nav link
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav a").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    }
  });
});

// Toast Notification System
const Toast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement("div");
      this.container.className = "toast-container";
      document.body.appendChild(this.container);
    }
  },

  show(message, type = "info", duration = 3000) {
    this.init();
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    this.container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = "slideIn 0.3s ease reverse";
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  success(message) {
    this.show(message, "success");
  },
  error(message) {
    this.show(message, "error");
  },
  info(message) {
    this.show(message, "info");
  },
};

// Form Validation
class FormValidator {
  constructor(form, rules) {
    this.form = form;
    this.rules = rules;
    this.init();
  }

  init() {
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));

    // Real-time validation
    Object.keys(this.rules).forEach((fieldName) => {
      const field = this.form.querySelector(`[name="${fieldName}"]`);
      if (field) {
        field.addEventListener("blur", () => this.validateField(fieldName));
        field.addEventListener("input", () => {
          if (field.classList.contains("error")) {
            this.validateField(fieldName);
          }
        });
      }
    });
  }

  validateField(fieldName) {
    const field = this.form.querySelector(`[name="${fieldName}"]`);
    const rules = this.rules[fieldName];
    const value = field.value.trim();
    let errorMsg = this.form.querySelector(`[data-error="${fieldName}"]`);

    // Create error element if not exists
    if (!errorMsg) {
      errorMsg = document.createElement("span");
      errorMsg.className = "error-message";
      errorMsg.dataset.error = fieldName;
      field.parentNode.appendChild(errorMsg);
    }

    for (const rule of rules) {
      const result = rule(value, this.form);
      if (result !== true) {
        field.classList.add("error");
        errorMsg.textContent = result;
        errorMsg.style.display = "block";
        return false;
      }
    }

    field.classList.remove("error");
    errorMsg.style.display = "none";
    return true;
  }

  validateAll() {
    let isValid = true;
    Object.keys(this.rules).forEach((fieldName) => {
      if (!this.validateField(fieldName)) {
        isValid = false;
      }
    });
    return isValid;
  }

  handleSubmit(e) {
    if (!this.validateAll()) {
      e.preventDefault();
      Toast.error("Please fix the errors in the form");
    }
  }
}

// Validation Rules
const ValidationRules = {
  required:
    (msg = "This field is required") =>
    (value) =>
      value.length > 0 || msg,

  email:
    (msg = "Please enter a valid email") =>
    (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || msg,

  minLength: (min, msg) => (value) =>
    value.length >= min || msg || `Minimum ${min} characters required`,

  maxLength: (max, msg) => (value) =>
    value.length <= max || msg || `Maximum ${max} characters allowed`,

  match:
    (fieldName, msg = "Fields do not match") =>
    (value, form) => {
      const otherField = form.querySelector(`[name="${fieldName}"]`);
      return value === otherField.value || msg;
    },

  pattern:
    (regex, msg = "Invalid format") =>
    (value) =>
      regex.test(value) || msg,
};

// Star Rating Component
class StarRating {
  constructor(container, options = {}) {
    this.container = container;
    this.value = options.value || 0;
    this.max = options.max || 5;
    this.readonly = options.readonly || false;
    this.onChange = options.onChange || (() => {});
    this.render();
  }

  render() {
    this.container.innerHTML = "";
    this.container.className = "star-rating";

    for (let i = 1; i <= this.max; i++) {
      const star = document.createElement("span");
      star.textContent = "★";
      star.dataset.value = i;

      if (i <= this.value) {
        star.classList.add("active");
      }

      if (!this.readonly) {
        star.addEventListener("click", () => this.setValue(i));
        star.addEventListener("mouseenter", () => this.highlight(i));
        star.addEventListener("mouseleave", () => this.highlight(this.value));
      }

      this.container.appendChild(star);
    }
  }

  highlight(value) {
    const stars = this.container.querySelectorAll("span");
    stars.forEach((star, index) => {
      star.classList.toggle("active", index < value);
    });
  }

  setValue(value) {
    this.value = value;
    this.highlight(value);
    this.onChange(value);
  }

  getValue() {
    return this.value;
  }
}

// Gallery Filter
class GalleryFilter {
  constructor(container, filterBtns) {
    this.container = container;
    this.filterBtns = filterBtns;
    this.items = container.querySelectorAll("[data-category]");
    this.init();
  }

  init() {
    this.filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.filter(btn.dataset.filter);
      });
    });
  }

  filter(category) {
    this.items.forEach((item) => {
      if (category === "all" || item.dataset.category === category) {
        item.style.display = "";
        item.style.animation = "fadeIn 0.5s ease";
      } else {
        item.style.display = "none";
      }
    });
  }
}

// Local Storage Helpers
const Storage = {
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  get(key, defaultValue = null) {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : defaultValue;
  },

  remove(key) {
    localStorage.removeItem(key);
  },
};

// Simple Auth Simulation
const Auth = {
  isLoggedIn() {
    return Storage.get("user") !== null;
  },

  login(email) {
    Storage.set("user", { email, loginTime: Date.now() });
  },

  logout() {
    Storage.remove("user");
  },

  getUser() {
    return Storage.get("user");
  },
};

// Export for use
window.Toast = Toast;
window.FormValidator = FormValidator;
window.ValidationRules = ValidationRules;
window.StarRating = StarRating;
window.GalleryFilter = GalleryFilter;
window.Storage = Storage;
window.Auth = Auth;
