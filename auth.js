import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const firebaseConfig={
  apiKey:"AIzaSyA7YvOjIOk-TXZGKihGEt0nVLon546PQj0",
  authDomain:"drew-store.firebaseapp.com",
  projectId:"drew-store",
  storageBucket:"drew-store.firebasestorage.app",
  messagingSenderId:"850749973359",
  appId:"1:850749973359:web:cebe4fe7b1db345b713e9a"
};

const auth=getAuth(initializeApp(firebaseConfig));
const modal=document.querySelector("#auth-modal");
const loginForm=document.querySelector("#login-form");
const registerForm=document.querySelector("#register-form");
const title=document.querySelector("#auth-title");
const desc=document.querySelector("#auth-desc");
const message=document.querySelector("#auth-message");
const switchText=document.querySelector("#switch-text");
const switchAuth=document.querySelector("#switch-auth");
const accountLabel=document.querySelector("#account-label");
const userMenu=document.querySelector("#user-menu");
const menuUsername=document.querySelector("#menu-username");

let registerMode=false;
let currentUser=null;

const usernameToEmail=u=>`${u.trim().toLowerCase()}@drewstore.local`;
const validUsername=u=>/^[A-Za-z0-9_]{3,20}$/.test(u);

function showMessage(text="",type=""){
  message.textContent=text;
  message.className=`message ${type}`.trim();
}

function setMode(register){
  registerMode=register;
  loginForm.hidden=register;
  registerForm.hidden=!register;
  title.textContent=register?"Tạo tài khoản":"Đăng nhập";
  desc.textContent=register?"Tạo tài khoản Drew Store mới.":"Chào mừng bạn quay lại.";
  switchText.textContent=register?"Đã có tài khoản?":"Chưa có tài khoản?";
  switchAuth.textContent=register?"Đăng nhập":"Đăng ký ngay";
  showMessage();
}

function openModal(){
  if(currentUser){userMenu.hidden=!userMenu.hidden;return;}
  modal.hidden=false;
  document.body.style.overflow="hidden";
}

function closeModal(){
  modal.hidden=true;
  document.body.style.overflow="";
  showMessage();
}

function friendlyError(error){
  return ({
    "auth/email-already-in-use":"Tên tài khoản này đã tồn tại.",
    "auth/invalid-credential":"Tài khoản hoặc mật khẩu không đúng.",
    "auth/weak-password":"Mật khẩu phải có ít nhất 6 ký tự.",
    "auth/too-many-requests":"Bạn thử quá nhiều lần. Hãy chờ rồi thử lại.",
    "auth/network-request-failed":"Không thể kết nối mạng.",
    "auth/operation-not-allowed":"Bạn chưa bật Email/Password trong Firebase."
  })[error?.code]||error?.message||"Đã xảy ra lỗi.";
}

document.querySelector("#open-auth").addEventListener("click",openModal);
document.querySelector("#hero-login").addEventListener("click",openModal);
document.querySelectorAll("[data-close]").forEach(el=>el.addEventListener("click",closeModal));
switchAuth.addEventListener("click",()=>setMode(!registerMode));

loginForm.addEventListener("submit",async event=>{
  event.preventDefault();
  const username=loginForm.username.value.trim();
  const password=loginForm.password.value;
  if(!validUsername(username)) return showMessage("Tên tài khoản không hợp lệ.","error");

  const button=loginForm.querySelector("button");
  button.disabled=true; button.textContent="Đang đăng nhập...";
  try{
    await signInWithEmailAndPassword(auth,usernameToEmail(username),password);
    loginForm.reset(); closeModal();
  }catch(error){showMessage(friendlyError(error),"error")}
  finally{button.disabled=false;button.textContent="Đăng nhập"}
});

registerForm.addEventListener("submit",async event=>{
  event.preventDefault();
  const username=registerForm.username.value.trim();
  const password=registerForm.password.value;
  const confirm=registerForm.confirmPassword.value;

  if(!validUsername(username)) return showMessage("Tên tài khoản phải có 3–20 ký tự, chỉ gồm chữ, số hoặc dấu _.","error");
  if(password.length<6) return showMessage("Mật khẩu phải có ít nhất 6 ký tự.","error");
  if(password!==confirm) return showMessage("Hai mật khẩu không trùng nhau.","error");

  const button=registerForm.querySelector("button");
  button.disabled=true; button.textContent="Đang tạo...";
  try{
    await createUserWithEmailAndPassword(auth,usernameToEmail(username),password);
    registerForm.reset(); closeModal();
  }catch(error){showMessage(friendlyError(error),"error")}
  finally{button.disabled=false;button.textContent="Tạo tài khoản"}
});

document.querySelector("#logout-button").addEventListener("click",async()=>{
  await signOut(auth);
  userMenu.hidden=true;
});

document.querySelectorAll(".require-login").forEach(button=>{
  button.addEventListener("click",()=>{
    if(!currentUser){
      openModal();
      showMessage("Bạn cần đăng nhập trước khi mua hàng.","error");
      return;
    }
    alert("Bạn đã đăng nhập. Nút mua hàng cũ có thể nối tiếp từ đây.");
  });
});

onAuthStateChanged(auth,user=>{
  currentUser=user;
  if(!user){
    accountLabel.textContent="Đăng nhập";
    userMenu.hidden=true;
    return;
  }
  const username=user.email?.split("@")[0]||"Người dùng";
  accountLabel.textContent=username;
  menuUsername.textContent=username;
});
