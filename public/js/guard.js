if (!localStorage.getItem('token')) {
  location.replace('index.html');
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    location.replace('index.html');
  });
});