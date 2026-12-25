// Configuration publique communiquée pour le projet URHC.
export const firebaseConfig = {
  apiKey: "AIzaSyAzU8PzJIXgemvoiUnrkjguiIJea8O1m84",
  authDomain: "urhc-ec99c.firebaseapp.com",
  projectId: "urhc-ec99c",
  storageBucket: "urhc-ec99c.firebasestorage.app",
  messagingSenderId: "421368530107",
  appId: "1:421368530107:web:887c766dcb1589a202559e"
};
export const cloudinaryConfig = {cloudName:"jcd371fs",uploadPreset:"urhc_upload"};

// Lecture facultative du catalogue publié, à la demande.
export async function readPublishedMedia() {
  const appSDK=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js");
  const dbSDK=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");
  const app=appSDK.getApps().length ? appSDK.getApp() : appSDK.initializeApp(firebaseConfig);
  const db=dbSDK.getFirestore(app);
  const result=[];
  let cursor=null;
  do {
    const constraints=[dbSDK.where("status","==","Publié"),dbSDK.orderBy(dbSDK.documentId()),dbSDK.limit(200)];
    if(cursor) constraints.push(dbSDK.startAfter(cursor));
    const batch=await dbSDK.getDocs(dbSDK.query(dbSDK.collection(db,"media"),...constraints));
    batch.forEach(doc=>result.push({id:doc.id,...doc.data()}));
    cursor=batch.size===200 ? batch.docs[batch.size-1] : null;
  } while(cursor);
  return result;
}
// Téléversement déclenché explicitement depuis le formulaire.
export async function uploadMedia(file) {
  const data=new FormData();
  data.append("file",file);
  data.append("upload_preset",cloudinaryConfig.uploadPreset);
  const resource=file.type.startsWith("audio/") || file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "image" : "raw";
  const response=await fetch("https://api.cloudinary.com/v1_1/"+cloudinaryConfig.cloudName+"/"+resource+"/upload",{method:"POST",body:data});
  const result=await response.json();
  if(!response.ok) throw Error(result.error?.message || "Téléversement impossible.");
  return result;
}
