// Photos live only in detached canvases and the current local download URL.
"use strict";
const byId = id => document.getElementById(id);
const video = byId("live");
const sheet = byId("print");
const format = byId("format");
const canStream = window.isSecureContext && !!navigator.mediaDevices?.getUserMedia;
const canCapture = "capture" in byId("phone") && navigator.maxTouchPoints > 0;
const shots = [];
let facing = "user";
let session = 0;
let expiry, download, sharedFile;
const target = () => Number(format.querySelector(":checked").value);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function showActions(...buttons) {
  for (const action of document.querySelectorAll("#actions button, #actions a")) {
    action.hidden = !buttons.includes(action.id);
  }
}

function message(text) {
  byId("status").textContent = text;
}

function expireAfter(seconds) {
  clearTimeout(expiry);
  expiry = setTimeout(() => reset("The last session has been cleared."), seconds * 1000);
}

function stopCamera() {
  const stream = video.srcObject;
  video.srcObject = null;
  video.hidden = true;
  stream?.getTracks().forEach(track => track.stop());
}

function reset(note = "") {
  ++session; // Invalidate pending camera permission, countdown and file callbacks.
  clearTimeout(expiry);
  stopCamera();
  shots.length = 0;
  if (download) URL.revokeObjectURL(download);
  download = sharedFile = null;
  byId("save").removeAttribute("href");
  byId("files").value = byId("phone").value = "";
  sheet.width = sheet.height = 0;
  sheet.hidden = true;
  byId("count").textContent = "";
  byId("progress").hidden = true;
  byId("setup").hidden = byId("welcome").hidden = byId("finder").hidden = false;
  byId("reset").textContent = "Start over";
  format.disabled = false;
  offerPhotos(note);
}

function offerPhotos(note) {
  const more = shots.length > 0;
  const buttons = ["pick"];
  if (canStream && !more) buttons.unshift("start");
  else if (canCapture) buttons.unshift("native");
  if (more) buttons.push("reset");
  showActions(...buttons);
  const remaining = target() - shots.length;
  byId("files").multiple = remaining > 1;
  byId("pick").textContent = remaining > 1 ? "Choose photos" : "Choose a photo";
  let hint = remaining === 1 ? "You’ll have 3 seconds to get ready." : "You’ll have 3 seconds between shots.";
  if (!canStream) {
    hint = "Live preview needs HTTPS or localhost. You can still use photos from this device.";
  }
  if (more) hint = shots.length + " of 3 ready. Add " + remaining + " more.";
  message(note || hint);
}

async function startCamera() {
  const current = ++session;
  stopCamera();
  showActions("reset");
  byId("setup").hidden = true;
  message("Waiting for camera access…");
  expireAfter(90);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facing }, width: { ideal: 1600 }, height: { ideal: 1200 } },
      audio: false
    });
    if (current !== session || document.hidden) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    video.srcObject = stream;
    const track = stream.getVideoTracks()[0];
    track.onended = () => {
      if (current === session) reset("Camera disconnected. Reconnect it or choose a photo.");
    };
    video.classList.toggle("mirror", (track.getSettings().facingMode || facing) === "user");
    byId("welcome").hidden = true;
    video.hidden = false;
    await video.play();
    if (current !== session) return;
    message("Get everyone in the frame. Each shot starts with a 3-second countdown.");
    byId("take").textContent = target() === 1 ? "Take photo" : "Take 3 photos";
    showActions("take", "reset");
    byId("take").focus({preventScroll: true});
    if (!navigator.mediaDevices.enumerateDevices) return;
    const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
    if (current === session && !byId("take").hidden &&
        devices.filter(d => d.kind === "videoinput").length > 1 && navigator.maxTouchPoints > 0) {
      byId("flip").hidden = false;
    }
  } catch (error) {
    if (current !== session) return;
    reset(error.name === "NotAllowedError"
      ? "Camera access was denied. Allow it in browser settings or choose a photo."
      : "Camera unavailable. Check that it’s connected and free, or choose a photo.");
  }
}

// Center-crop to the same 4:3 area as the viewfinder. Never export file metadata.
function frame(source, width, height) {
  const result = document.createElement("canvas");
  result.width = target() === 1 ? 1280 : 960;
  result.height = result.width * 3 / 4;
  const context = result.getContext("2d", {alpha: false});
  const scale = Math.max(result.width / width, result.height / height);
  if (source === video && video.classList.contains("mirror")) {
    context.translate(result.width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(source, (result.width - width * scale) / 2,
    (result.height - height * scale) / 2, width * scale, height * scale);
  return result;
}

async function takePhotos() {
  const current = session;
  clearTimeout(expiry);
  showActions("reset");
  message("Look at the camera!");
  const progress = byId("progress");
  progress.hidden = target() === 1;
  while (shots.length < target()) {
    progress.textContent = "Shot " + (shots.length + 1) + " of " + target();
    for (let n = 3; n > 0; n--) {
      byId("count").textContent = n;
      await wait(1000);
      if (current !== session) return;
    }
    byId("count").textContent = "";
    if (!video.videoWidth || video.readyState < 2) return reset("The camera stopped. Please try again.");
    shots.push(frame(video, video.videoWidth, video.videoHeight));
    if (shots.length < target()) {
      progress.textContent = "Got it!";
      await wait(480);
      if (current !== session) return;
    }
  }
  stopCamera();
  finish(current);
}

async function readPhotos(input) {
  const files = Array.from(input.files);
  if (files.length > target() - shots.length) {
    input.value = "";
    offerPhotos("Too many photos. Choose only " + (target() - shots.length) + " more.");
    return;
  }
  input.value = "";
  if (!files.length) return;
  const current = ++session;
  showActions("reset");
  format.disabled = true;
  expireAfter(90);
  message("Preparing your photos…");
  let error = "";
  for (const file of files) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (current !== session) return;
      shots.push(frame(image, image.naturalWidth, image.naturalHeight));
    } catch {
      error = "One image couldn’t be opened. Choose another JPEG or PNG.";
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  if (shots.length === target()) return finish(current);
  format.disabled = shots.length > 0;
  offerPhotos(error);
}

function compose() {
  const border = 28;
  const {width, height} = shots[0];
  sheet.width = width + 2 * border;
  sheet.height = border + shots.length * (height + border) + 148;
  const ctx = sheet.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  shots.forEach((shot, i) => ctx.drawImage(shot, border, border + i * (height + border)));
  ctx.fillStyle = "#e95420";
  ctx.fillRect(0, sheet.height - 12, sheet.width, 12);
  const mark = byId("mascot");
  if (mark.naturalWidth) {
    const scale = Math.min(132 / mark.naturalWidth, 110 / mark.naturalHeight);
    const w = mark.naturalWidth * scale, h = mark.naturalHeight * scale;
    ctx.drawImage(mark, sheet.width - border - w, sheet.height - 85 - h / 2, w, h);
  }
  ctx.fillStyle = "#262626";
  ctx.font = '500 54px "Ubuntu variable", sans-serif';
  const brand = byId("brand").textContent;
  ctx.fillText(byId("caption").value.trim() || brand, border, sheet.height - 87, width - 154);
  ctx.font = '32px "Ubuntu variable", sans-serif';
  const date = new Date().toLocaleDateString(undefined, { dateStyle: "medium" });
  ctx.fillText(brand + "   /   " + date, border, sheet.height - 40, width - 154);
}

async function finish(current) {
  byId("setup").hidden = byId("progress").hidden = true;
  message("Preparing your print…");
  showActions("reset");
  expireAfter(90);
  await Promise.all([document.fonts.ready, byId("mascot").decode().catch(() => {})]);
  if (session !== current) return;
  compose();
  sheet.toBlob(blob => {
    if (session !== current) return;
    if (!blob) return reset("Couldn’t create this print. Please try again.");
    shots.length = 0;
    const filename = "coreaoke-" + Date.now() + ".png";
    download = URL.createObjectURL(blob);
    const save = byId("save");
    save.href = download;
    save.download = filename;
    save.textContent = target() === 1 ? "Save photo" : "Save strip";
    byId("welcome").hidden = byId("finder").hidden = true;
    sheet.hidden = false;
    byId("reset").textContent = "Done & clear";
    showActions("save", "again", "reset");
    if (navigator.share && navigator.canShare && window.File) {
      sharedFile = new File([blob], filename, {type: blob.type});
      byId("share").hidden = !navigator.canShare({files: [sharedFile]});
    }
    message("Save your print before leaving. This preview clears automatically after 90 seconds.");
    save.focus({preventScroll: true});
  }, "image/png");
}

byId("start").onclick = startCamera;
byId("take").onclick = takePhotos;
byId("flip").onclick = () => {
  facing = facing === "user" ? "environment" : "user";
  startCamera();
};
byId("pick").onclick = () => byId("files").click();
byId("native").onclick = () => byId("phone").click();
for (const id of ["files", "phone"]) byId(id).onchange = event => readPhotos(event.target);
byId("reset").onclick = byId("again").onclick = () => reset();
byId("share").onclick = async () => {
  const current = session;
  try {
    await navigator.share({files: [sharedFile]});
  } catch (error) {
    if (current === session && error.name !== "AbortError") message("Sharing unavailable. Save the PNG instead.");
  }
};
format.onchange = () => offerPhotos();
document.addEventListener("visibilitychange", () => {
  const cameraActive = byId("setup").hidden && sheet.hidden;
  if (document.hidden && cameraActive) reset();
});
window.addEventListener("pagehide", () => reset());
reset();
