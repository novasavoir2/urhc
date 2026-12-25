import {firebaseConfig, cloudinaryConfig, uploadMedia} from "./services.js";
let connection;
export function connect() {
  if (!connection) connection=(async()=>{
    const appSDK=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js");
    const authSDK=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js");
    const dbSDK=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");
    const app=appSDK.getApps().length ? appSDK.getApp() : appSDK.initializeApp(firebaseConfig);
    return {auth:authSDK.getAuth(app),db:dbSDK.getFirestore(app),authSDK,dbSDK};
  })().catch(e=>{connection=null;throw e;});
  return connection;
}
export async function signIn(email,password,register=false) {
  const {auth,authSDK}=await connect();
  const method=register ? authSDK.createUserWithEmailAndPassword : authSDK.signInWithEmailAndPassword;
  return (await method(auth,email,password)).user;
}
export async function signOut() {
  const {auth,authSDK}=await connect();await authSDK.signOut(auth);
}
export async function session() {
  const {auth,authSDK}=await connect();
  await auth.authStateReady();
  return auth.currentUser;
}
export async function readEditorial() {
  const {db,dbSDK}=await connect();
  const snapshot=await dbSDK.getDocs(dbSDK.collection(db,"urhc_editorial"));
  const result={media:{},pages:{},settings:{}};
  snapshot.forEach(doc=>{
    const data=doc.data();
    if(data.kind==="media") result.media[data.key]=data.value;
    if(data.kind==="pages") result.pages[data.key]=data.value;
    if(data.kind==="settings") result.settings[data.key]=data.value;
  });
  return result;
}
export async function saveEditorial(kind,key,value) {
  const {auth,db,dbSDK}=await connect();
  if (!auth.currentUser) throw Error("Connectez-vous avant de publier.");
  await dbSDK.setDoc(dbSDK.doc(db,"urhc_editorial",kind+"_"+key),{kind,key,value,updatedAt:dbSDK.serverTimestamp()});
}
export async function submitProposal(value) {
  const {auth,db,dbSDK}=await connect();
  if(!auth.currentUser) throw Error("Connectez-vous pour proposer une publication.");
  await dbSDK.addDoc(dbSDK.collection(db,"urhc_submissions"),{
    ...value,author:auth.currentUser.uid,status:"En attente",createdAt:dbSDK.serverTimestamp()
  });
}
export async function readProposals() {
  const {db,dbSDK}=await connect();
  const snap=await dbSDK.getDocs(dbSDK.collection(db,"urhc_submissions"));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
export async function reviewProposal(id,status) {
  const {db,dbSDK}=await connect();
  await dbSDK.updateDoc(dbSDK.doc(db,"urhc_submissions",id),{status});
}
export {uploadMedia,cloudinaryConfig};
