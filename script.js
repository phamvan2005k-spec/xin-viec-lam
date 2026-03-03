// --- 1. LỚP QUẢN LÝ API (GIẢ LẬP) ---
const ApiService = {
  // API Lấy danh sách việc làm
  async fetchJobs() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const data = JSON.parse(localStorage.getItem("jobs")) || [];
        resolve(data);
      }, 500);
    });
  },

  // API Đăng ký người dùng
  async register(userData) {
    return new Promise((resolve, reject) => {
      let users = JSON.parse(localStorage.getItem("users")) || [];
      if (users.find((u) => u.email === userData.email)) {
        reject("Email đã tồn tại trên hệ thống!");
      } else {
        users.push(userData);
        localStorage.setItem("users", JSON.stringify(users));
        resolve({ status: 200, message: "Đăng ký thành công" });
      }
    });
  },

  // API Đăng nhập
  async login(email, pass) {
    return new Promise((resolve, reject) => {
      let users = JSON.parse(localStorage.getItem("users")) || [];
      const user = users.find((u) => u.email === email && u.pass === pass);
      if (user) {
        resolve(user);
      } else {
        reject("Sai tài khoản hoặc mật khẩu");
      }
    });
  },

  // API Đăng tin tuyển dụng mới
  async postJobApi(newJob) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let jobs = JSON.parse(localStorage.getItem("jobs")) || [];
        jobs.push(newJob);
        localStorage.setItem("jobs", JSON.stringify(jobs));
        resolve(true);
      }, 300);
    });
  },

  // API Ứng tuyển
  async postApplication(appData) {
    let apps = JSON.parse(localStorage.getItem("applications")) || [];
    apps.push(appData);
    localStorage.setItem("applications", JSON.stringify(apps));
    return { success: true };
  },
};

// --- 2. KHỞI TẠO DỮ LIỆU BAN ĐẦU (Nếu chưa có trong LocalStorage) ---
if (!localStorage.getItem("users")) {
  localStorage.setItem(
    "users",
    JSON.stringify([
      {
        name: "Quản trị viên",
        email: "admin@gmail.com",
        pass: "123",
        role: "admin",
      },
    ]),
  );
}

let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let applications = JSON.parse(localStorage.getItem("applications")) || [];

// --- 3. KHỞI CHẠY ---
window.onload = function () {
  renderJobs();
  updateUI();
};

function updateUI() {
  const authBtns = document.getElementById("authBtns");
  const userInfoSidebar = document.getElementById("userInfoSidebar");
  const displayUserName = document.getElementById("displayUserName");

  const menus = ["menuProfile", "menuResume", "menuEmployer", "menuAdmin"];
  menus.forEach((m) => {
    const el = document.getElementById(m);
    if (el) el.style.display = "none";
  });

  if (currentUser) {
    if (authBtns) authBtns.style.display = "none";
    if (userInfoSidebar) {
      userInfoSidebar.style.display = "block";
      displayUserName.innerText = currentUser.name;
    }
    document.getElementById("menuProfile").style.display = "block";
    if (currentUser.role === "candidate") {
      document.getElementById("menuResume").style.display = "block";
    } else if (currentUser.role === "employer") {
      document.getElementById("menuEmployer").style.display = "block";
    } else if (currentUser.role === "admin") {
      document.getElementById("menuAdmin").style.display = "block";
      document.getElementById("menuEmployer").style.display = "block";
    }
  } else {
    if (authBtns) authBtns.style.display = "block";
    if (userInfoSidebar) userInfoSidebar.style.display = "none";
  }
}

// --- 4. ĐIỀU HƯỚNG & AUTH (SỬ DỤNG ASYNC/AWAIT) ---
function showPage(pageId) {
  document
    .querySelectorAll(".page-section")
    .forEach((p) => (p.style.display = "none"));
  const targetPage = document.getElementById(pageId);
  if (targetPage) targetPage.style.display = "block";

  if (pageId === "profilePage") fillProfileData();
  if (pageId === "adminPage") switchAdminTab("candidate");
  if (pageId === "employerJobPage") renderEmployerDashboard();
  if (pageId === "resumePage") {
    document.getElementById("resSummary").value = currentUser.summary || "";
    document.getElementById("resCVLink").value = currentUser.cvLink || "";
  }
}

function openAuth() {
  document.getElementById("authModal").style.display = "flex";
}
function closeAuth() {
  document.getElementById("authModal").style.display = "none";
}

function switchTab(type) {
  const isLogin = type === "login";
  document.getElementById("loginForm").style.display = isLogin
    ? "block"
    : "none";
  document.getElementById("registerArea").style.display = isLogin
    ? "none"
    : "block";
  document.getElementById("tabLogin").classList.toggle("active", isLogin);
  document.getElementById("tabRegister").classList.toggle("active", !isLogin);
}

// ĐĂNG KÝ (Cập nhật dùng ApiService)
document.getElementById("registerForm").onsubmit = async function (e) {
  e.preventDefault();
  const role = document.querySelector('input[name="userType"]:checked').value;
  const newUser = {
    name: document.getElementById("regName").value,
    email: document.getElementById("regEmail").value,
    pass: document.getElementById("regPass").value,
    role: role,
    age: "",
    target: "",
    summary: "",
    cvLink: "",
    address: "",
    company:
      role === "employer" ? document.getElementById("regName").value : "",
  };

  try {
    await ApiService.register(newUser);
    alert("Đăng ký thành công! Hãy đăng nhập.");
    switchTab("login");
  } catch (error) {
    alert(error);
  }
};

// ĐĂNG NHẬP (Cập nhật dùng ApiService)
document.getElementById("loginForm").onsubmit = async function (e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const pass = document.getElementById("loginPass").value;

  try {
    const user = await ApiService.login(email, pass);
    localStorage.setItem("currentUser", JSON.stringify(user));
    location.reload();
  } catch (error) {
    alert(error);
  }
};

function logout() {
  localStorage.removeItem("currentUser");
  location.reload();
}

// --- 5. TRANG CÁ NHÂN & HỒ SƠ ---
function fillProfileData() {
  if (!currentUser) return;
  document.getElementById("profName").value = currentUser.name || "";
  document.getElementById("profEmail").value = currentUser.email || "";

  const isCandidate = currentUser.role === "candidate";
  const isEmployer = currentUser.role === "employer";

  document.getElementById("candidateOnlyFields").style.display = isCandidate
    ? "block"
    : "none";
  document.getElementById("employerOnlyFields").style.display = isEmployer
    ? "block"
    : "none";

  if (isCandidate) {
    document.getElementById("profAge").value = currentUser.age || "";
    document.getElementById("profTarget").value = currentUser.target || "";
  }
  if (isEmployer) {
    document.getElementById("profCompany").value = currentUser.company || "";
    document.getElementById("profAddress").value = currentUser.address || "";
  }
}

function saveProfile() {
  let users = JSON.parse(localStorage.getItem("users"));
  const idx = users.findIndex((u) => u.email === currentUser.email);
  if (idx === -1) return;

  users[idx].name = document.getElementById("profName").value;
  if (currentUser.role === "employer") {
    users[idx].company = document.getElementById("profCompany").value;
    users[idx].address = document.getElementById("profAddress").value;
  } else if (currentUser.role === "candidate") {
    users[idx].age = document.getElementById("profAge").value;
    users[idx].target = document.getElementById("profTarget").value;
  }

  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify(users[idx]));
  currentUser = users[idx];
  alert("Đã lưu thông tin cá nhân!");
}

// --- 6. VIỆC LÀM & ỨNG TUYỂN (Cập nhật dùng ApiService) ---
async function renderJobs() {
  const grid = document.getElementById("jobGrid");
  if (!grid) return;

  grid.innerHTML = "<p>Đang tải việc làm từ hệ thống...</p>";
  const jobs = await ApiService.fetchJobs();

  grid.innerHTML =
    jobs
      .map(
        (j) => `
    <div class="job-card">
      <img src="${j.img || "https://cdn-icons-png.flaticon.com/512/3850/3850285.png"}" alt="logo">
      <h3>${j.title}</h3>
      <p><b>${j.company}</b></p>
      <p><small><i class="fa fa-map-marker-alt"></i> ${j.location} | <i class="fa fa-money-bill"></i> ${j.salary}</small></p>
      <button class="btn-submit" onclick="applyJob(${j.id})">Ứng tuyển ngay</button>
    </div>
  `,
      )
      .join("") || "<p>Hiện chưa có việc làm nào.</p>";
}

async function postJob() {
  const title = document.getElementById("jobTitlePost").value;
  const salary = document.getElementById("jobSalaryPost").value;
  const loc = document.getElementById("jobLocPost").value;

  if (!title || !salary || !loc) return alert("Vui lòng nhập đủ thông tin!");

  const newJob = {
    id: Date.now(),
    title: title,
    company: currentUser.company || "Công ty chưa đặt tên",
    salary: salary,
    location: loc,
    img: "https://cdn-icons-png.flaticon.com/512/3850/3850285.png",
  };

  await ApiService.postJobApi(newJob);
  alert("Đăng tin thành công!");

  document.getElementById("jobTitlePost").value = "";
  document.getElementById("jobSalaryPost").value = "";
  document.getElementById("jobLocPost").value = "";

  renderJobs();
  renderEmployerDashboard();
}

async function applyJob(jobId) {
  if (!currentUser) return alert("Vui lòng đăng nhập để ứng tuyển!");
  if (currentUser.role !== "candidate")
    return alert("Chỉ dành cho tài khoản Ứng viên!");

  const jobs = await ApiService.fetchJobs();
  const job = jobs.find((j) => j.id === jobId);

  const isApplied = applications.find(
    (a) => a.userEmail === currentUser.email && a.jobId === jobId,
  );
  if (isApplied) return alert("Bạn đã nộp đơn cho công việc này rồi!");

  const appData = {
    id: Date.now(),
    jobId: jobId,
    userEmail: currentUser.email,
    userName: currentUser.name,
    jobTitle: job.title,
    company: job.company,
    status: "Chờ duyệt",
  };

  await ApiService.postApplication(appData);
  applications.push(appData);
  alert("Nộp đơn thành công!");
}

// --- 7. QUẢN LÝ ---
function renderEmployerDashboard() {
  const list = document.getElementById("employerAppList");
  if (!list) return;

  const myApps = applications.filter((a) => a.company === currentUser.company);
  list.innerHTML =
    myApps
      .map(
        (a) => `
    <tr>
      <td><b>${a.userName}</b></td>
      <td>${a.jobTitle}</td>
      <td><span class="badge">${a.status}</span></td>
      <td>
        <button onclick="approveApp(${a.id})" style="color:green; font-weight:bold; cursor:pointer;">Duyệt</button>
        <button onclick="viewCV('${a.userEmail}')" style="color:blue; margin-left:10px; cursor:pointer;">Xem CV</button>
      </td>
    </tr>
  `,
      )
      .join("") || '<tr><td colspan="4">Chưa có ứng viên nào.</td></tr>';
}

function viewCV(email) {
  const usersAll = JSON.parse(localStorage.getItem("users"));
  const applicant = usersAll.find((u) => u.email === email);
  if (applicant && applicant.cvLink) window.open(applicant.cvLink, "_blank");
  else alert("Ứng viên này chưa cập nhật Link CV!");
}

function switchAdminTab(type) {
  document
    .querySelectorAll(".btn-tab")
    .forEach((b) => b.classList.remove("active"));
  const usersAll = JSON.parse(localStorage.getItem("users"));

  const isAppTab = type === "apps";
  document.getElementById("adminUserSection").style.display = isAppTab
    ? "none"
    : "block";
  document.getElementById("adminAppsSection").style.display = isAppTab
    ? "block"
    : "none";

  if (isAppTab) {
    const appList = document.getElementById("adminAppList");
    appList.innerHTML =
      applications
        .map(
          (a) => `
      <tr><td>${a.userName}</td><td>${a.jobTitle}</td><td>${a.status}</td>
      <td><button class="btn-delete" onclick="deleteApp(${a.id})">Xóa</button></td></tr>
    `,
        )
        .join("") || '<tr><td colspan="4">Trống.</td></tr>';
  } else {
    const userList = document.getElementById("adminUserList");
    const filtered = usersAll.filter((u) => u.role === type);
    userList.innerHTML = filtered
      .map(
        (u) => `
      <tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td>
      <td><button class="btn-delete" onclick="deleteUser('${u.email}')">Xóa</button></td></tr>
    `,
      )
      .join("");
  }
}
