///**************** CONSTANTES/VARIABLES ******************///


//const greyScale = "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`\'.";

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

//ctx.font = "monospace"

const scale = 6;
//let cameraCords = [60,-100,10];
let cameraCords = [0,0,10]
let camera_angles = [0,90];// al[0], bet[1]
let camera_distance=300;// funciona :|


let queue = [];

///**************** CLASES/OBXECTOS ******************///

class vertice {
    constructor(x,y,z){
        this.x=x;
        this.y=y;
        this.z=z;

        this.projectedCords;
        this.View;
        this.size=1;
    }

    update(){
        let aux= getProjectedPoint(this.x,this.y,this.z);
        this.projectedCords = cordCorrect(aux[0],aux[1]);
        this.View = aux[2];
    }

    draw(color){

           this.update();

           if(this.View){
                ctx.fillStyle=color;
                ctx.fillRect(this.projectedCords[0]-(this.size/2),this.projectedCords[1]-(this.size/2),this.size,this.size);
           }
    }
}

class Triangulo {
    constructor(v1,v2,v3,color){
        this.verts = [v1,v2,v3];
        this.vertices = [];
        this.color = color;
        this.View;
        this.size=0.5;
    }

    checkView(){
        this.View = false;

        for(const i in this.verts){
            this.verts[i].update();
            if(this.verts[1].View){
                this.View = true;
            }
        }
    }

    draw(){

        ctx.clearRect(0,0,canvas.width,canvas.height);

        this.checkView();

        if(this.View){

            this.vertices = [];

            for (const i in this.verts){
                this.verts[i].draw(this.color);
                this.vertices.push(this.verts[i].projectedCords);

            }

            ctx.beginPath();
            ctx.moveTo(this.vertices[0][0],this.vertices[0][1]);
            ctx.lineTo(this.vertices[1][0],this.vertices[1][1]);
            ctx.lineTo(this.vertices[2][0],this.vertices[2][1]);
            ctx.moveTo(this.vertices[2][0],this.vertices[2][1]);
            ctx.lineTo(this.vertices[0][0],this.vertices[0][1]);


            ctx.strokeStyle="white";
            ctx.lineWidth=this.size;
            ctx.stroke();

        }
    }
}

class Cube{
    constructor(vAf,vBf,vCf,vDf,vAb,vBb,vCb,vDb,color){
    this.vAf=vAf;
    this.vBf=vBf;
    this.vCf=vCf;
    this.vDf=vDf;
    this.vAb=vAb;
    this.vBb=vBb;
    this.vCb=vCb;
    this.vDb=vDb;
    this.color = color;
    }

    draw(){
    // The front face
    DrawLine(ProjectVertex(this.vAf), ProjectVertex(this.vBf), this.color);
    DrawLine(ProjectVertex(this.vBf), ProjectVertex(this.vCf), this.color);
    DrawLine(ProjectVertex(this.vCf), ProjectVertex(this.vDf), this.color);
    DrawLine(ProjectVertex(this.vDf), ProjectVertex(this.vAf), this.color);

    // The back face
    DrawLine(ProjectVertex(this.vAb), ProjectVertex(this.vBb), this.color);
    DrawLine(ProjectVertex(this.vBb), ProjectVertex(this.vCb), this.color);
    DrawLine(ProjectVertex(this.vCb), ProjectVertex(this.vDb), this.color);
    DrawLine(ProjectVertex(this.vDb), ProjectVertex(this.vAb), this.color);

    // The front-to-back edges
    DrawLine(ProjectVertex(this.vAf), ProjectVertex(this.vAb), this.color);
    DrawLine(ProjectVertex(this.vBf), ProjectVertex(this.vBb), this.color);
    DrawLine(ProjectVertex(this.vCf), ProjectVertex(this.vCb), this.color);
    DrawLine(ProjectVertex(this.vDf), ProjectVertex(this.vDb), this.color);
    }
}

///**************** FUNCIONS ******************///


/*********MATEMATICAS*********/

function cordCorrect(x,y){
    //Conversion dende o espacio tridimensinal ao canvas
    return [x+(sizex/2),(sizey/2)-y];
}

function radians(degrees){
    //Conversion de grados a radians
    return degrees*(Math.PI/180)
}

function normalizarVector(x,y,z){
    let dim = Math.sqrt(x**2+y**2+z**2);
    let v = [x/dim,y/dim,z/dim];
    return v;
}
/*
function dist2Puntos(A,B){
    //Distancia entre dous puntos
    return Math.sqrt((B[0]-A[0])**2+(B[1]-A[1])**2+(B[2]-A[2])**2)
}
*/
function productoEscalar(v,u){

    return (v[0]*u[0])+(v[1]*u[1])+(v[2]*u[2]);
}

function productoVectorial(v,u){

    return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
}

function rotarVector(v/*Vector Guia*/,k/*Vector a rotar*/,angle){
    let v_prima = normalizarVector(v[0],v[1],v[2]);

    let a = k.map(function(x){return x * Math.cos(angle)})
    let b = productoVectorial(v_prima,k).map(function(x){return x * Math.sin(angle)})
    let c = v_prima.map(function(x){return x * productoEscalar(v_prima,k)*(1-Math.cos(angle))})

    let ab = a.map(function (num,idx) {return num +b[idx];})
    let abc = ab.map(function (num,idx) {return num +c[idx];})

    return abc;
}

//Usada na inView function
function normalFace(A,B,C,D,P){
    ab = [B[0]-A[0],B[1]-A[1],B[2]-A[2]];
    ac = [C[0]-A[0],C[1]-A[1],C[2]-A[2]];

    let n1 = productoVectorial(ab,ac);

    let s1 = productoEscalar(n1,[P[0]-A[0],P[1]-A[1],P[2]-A[2]]);
    let r1 = productoEscalar(n1,[D[0]-A[0],D[1]-A[1],D[2]-A[2]]);

    if (Math.sign(s1)== Math.sign(r1) || Math.sign(s1) == 0){
        return true;
    }else{
        return false;
    }
}

function getPlaneAxis(){

let y1 = [-Math.sin(radians(camera_angles[1])),Math.cos(radians(camera_angles[1])),0];
let z1 = [-Math.cos(radians(camera_angles[1]))*Math.sin(radians(camera_angles[0])),-Math.sin(radians(camera_angles[1]))*Math.sin(radians(camera_angles[0])),Math.cos(radians(camera_angles[0]))];
let x1 = [Math.cos(radians(camera_angles[1]))*Math.cos(radians(camera_angles[0])),Math.sin(radians(camera_angles[1]))*Math.cos(radians(camera_angles[0])),Math.sin(radians(camera_angles[0]))]

return [x1,y1,z1];
}

function getPlanePoint(vector,plano,h,B){
    let P =[(vector[0]*h)/(plano[0]*vector[0]+plano[1]*vector[1]+plano[2]*vector[2]),(vector[1]*h)/(plano[0]*vector[0]+plano[1]*vector[1]+plano[2]*vector[2]),(vector[2]*h)/(plano[0]*vector[0]+plano[1]*vector[1]+plano[2]*vector[2])];

    let PlaneAxis = getPlaneAxis();

    let dxa = [P[0]-B[0],P[1]-B[1],P[2]-B[2]];

    let xx = dxa[0]* PlaneAxis[1][0]+dxa[1]*PlaneAxis[1][1]+dxa[2]* PlaneAxis[1][2]
    let yy = dxa[0]* PlaneAxis[2][0]+dxa[1]* PlaneAxis[2][1]+dxa[2]* PlaneAxis[2][2]
    return [xx,yy]
}

function getProjectedPoint(x,y,z){

let B=[];
let h;
let n;

// Calcular o vector normal do plano

B[0]= cameraCords[0]+camera_distance* Math.cos(radians(camera_angles[0]))*Math.cos(radians(camera_angles[1]));
B[1]= cameraCords[1]+camera_distance* Math.cos(radians(camera_angles[0]))*Math.sin(radians(camera_angles[1]));
B[2]= cameraCords[2]+camera_distance* Math.sin(radians(camera_angles[0]));

n=[B[0]-cameraCords[0],B[1]-cameraCords[1],B[2]-cameraCords[2]];

h=n[0]*B[0]+n[1]*B[1]+n[2]*B[2];

let D=(-n[0]*x-n[1]*y-n[2]*z+h)/((n[0])**2+(n[1])**2+(n[2])**2)

//Vector dende a camara ata o punto
let vector= [x-cameraCords[0],y-cameraCords[1],z-cameraCords[2]];

let P = getPlanePoint(vector,n,h,B);

return [P[0],P[1],InView(x,y,z)];
}

function InView(x,y,z){

    let P = [x,y,z];

    let PlaneAxis = getPlaneAxis();//0,x/1,y/2,z

    //o de fov/2 e para que o maximo angulo non sexa + de 90, esto poderiase mirar decambialo

    //Vectores guias para as esquinas
    let m = rotarVector(PlaneAxis[2],PlaneAxis[0],radians(90));
    let l = rotarVector(PlaneAxis[2],PlaneAxis[0],radians(-90));


    let b = rotarVector(PlaneAxis[1],m,radians(90));//Esquina inferior dereita

    let c = rotarVector(PlaneAxis[1],l,radians(90));//Esquina inferior esquerda

    let d = rotarVector(PlaneAxis[1],m,radians(-90));//Esquina superior dereita

    let e = rotarVector(PlaneAxis[1],l,radians(-90));//Esquina superior esquerda

    let Pt= [
    cameraCords[0]+PlaneAxis[0][0],
    cameraCords[1]+PlaneAxis[0][1],
    cameraCords[2]+PlaneAxis[0][2]
    ]


    let faceA = normalFace(cameraCords,b,c,Pt,P);

    let faceB = normalFace(cameraCords,b,d,Pt,P);

    let faceC = normalFace(cameraCords,d,e,Pt,P);

    let faceD = normalFace(cameraCords,e,c,Pt,P);

    let faceE = normalFace(b,c,d,cameraCords,Pt)

    let inside = faceA && faceB && faceC && faceD && faceE;

    return inside;
}




/*********RENDERIZADO*********/

function clear(){
    //Clear the canvas
    ctx.clearRect(0,0,sizex,sizey);
}

function ProjectVertex(v) {
    v.draw("red");
    return v;
}

function DrawLine(A,B,color){
            ctx.beginPath();
            ctx.moveTo(A.projectedCords[0],A.projectedCords[1]);
            ctx.lineTo(B.projectedCords[0],B.projectedCords[1]);

            ctx.strokeStyle= color;
            ctx.lineWidth=1;
            ctx.stroke();

}

/*
function movement(key){
    let axis = getPlaneAxis();

    switch(key.code){
        case "KeyD":
            cameraCords = cameraCords.map(function(num,idx){return num +axis[1][idx]});
            break;
        case "KeyW":
            cameraCords = cameraCords.map(function(num,idx){return num + axis[0][idx]});
            break;
        case "KeyA":
            cameraCords = cameraCords.map(function(num,idx){return num - axis[1][idx]});
            break;
        case "KeyS":
            cameraCords = cameraCords.map(function(num,idx){return num - axis[0][idx]});
            break;
        case "Space":
            cameraCords = cameraCords.map(function(num,idx){return num + axis[2][idx]});
            break;
        case "KeyT":
            cameraCords = cameraCords.map(function(num,idx){return num - axis[2][idx]});
            break;
        case "KeyQ":
            camera_angles[1] -=1;
            break;
        case "KeyE":
            camera_angles[1] +=1;
            break;
        case "KeyR":
            camera_angles[0] +=1;
            break;
        case "KeyF":
            camera_angles[0] -=1;
            break;
    }

}
*/
function drawwwww(){
// The front face
DrawLine(ProjectVertex(vAf), ProjectVertex(vBf), "BLUE");
DrawLine(ProjectVertex(vBf), ProjectVertex(vCf), "BLUE");
DrawLine(ProjectVertex(vCf), ProjectVertex(vDf), "BLUE");
DrawLine(ProjectVertex(vDf), ProjectVertex(vAf), "BLUE");

// The back face
DrawLine(ProjectVertex(vAb), ProjectVertex(vBb), "RED");
DrawLine(ProjectVertex(vBb), ProjectVertex(vCb), "RED");
DrawLine(ProjectVertex(vCb), ProjectVertex(vDb), "RED");
DrawLine(ProjectVertex(vDb), ProjectVertex(vAb), "RED");

// The front-to-back edges
DrawLine(ProjectVertex(vAf), ProjectVertex(vAb), "GREEN");
DrawLine(ProjectVertex(vBf), ProjectVertex(vBb), "GREEN");
DrawLine(ProjectVertex(vCf), ProjectVertex(vCb), "GREEN");
DrawLine(ProjectVertex(vDf), ProjectVertex(vDb), "GREEN");
}

function refresh(){
    clear();
    for (let x in queue){
        queue[x].draw();
    }
}

/*********CONFIGURACION DO CANVAS*********/

function HDcanvas(){

 sizex = window.innerWidth-18;
 sizey = window.innerHeight-15;


canvas.style.width = sizex +"px";
canvas.style.height = sizey +"px";

canvas.width = Math.floor(sizex * scale);
canvas.height = Math.floor(sizey * scale);

ctx.setTransform(scale, 0, 0, scale, 0, 0);

}

const resize = () => {
    HDcanvas();
    refresh();
}

///**************** INICIALIZACION ******************///

// Source - https://stackoverflow.com/a/12444641
// Posted by Braden Best, modified by community. See post 'Timeline' for change history
// Retrieved 2026-12-31, License - CC BY-SA 4.0


var map = {}; // You could also use an array
onkeydown = onkeyup = function(e){
    e = e || event; // to deal with IE
    map[e.code] = e.type == 'keydown';
    /* insert conditional here */

    let axis = getPlaneAxis();

    if(map["KeyD"]){cameraCords = cameraCords.map(function(num,idx){return num +axis[1][idx]});}
    if(map["KeyW"]){cameraCords = cameraCords.map(function(num,idx){return num +axis[0][idx]});}
    if(map["KeyA"]){cameraCords = cameraCords.map(function(num,idx){return num -axis[1][idx]});}
    if(map["KeyS"]){cameraCords = cameraCords.map(function(num,idx){return num -axis[0][idx]});}
    if(map["Space"]){cameraCords = cameraCords.map(function(num,idx){return num +axis[2][idx]});}
    if(map["KeyT"]){cameraCords = cameraCords.map(function(num,idx){return num -axis[2][idx]});}

    if(map["KeyQ"]){camera_angles[1] -=1;}
    if(map["KeyE"]){camera_angles[1] +=1;}
    if(map["KeyR"]){camera_angles[0] +=1;}
    if(map["KeyF"]){camera_angles[0] -=1;}

   refresh();

}

/*
function movement(key){
    let axis = getPlaneAxis();
    console.log(key.code)

    switch(key.code){
        case "KeyD":
            cameraCords = cameraCords.map(function(num,idx){return num +axis[1][idx]});
            break;
        case "KeyW":
            cameraCords = cameraCords.map(function(num,idx){return num + axis[0][idx]});
            break;
        case "KeyA":
            cameraCords = cameraCords.map(function(num,idx){return num - axis[1][idx]});
            break;
        case "KeyS":
            cameraCords = cameraCords.map(function(num,idx){return num - axis[0][idx]});
            break;
        case "Space":
            cameraCords = cameraCords.map(function(num,idx){return num + axis[2][idx]});
            break;
        case "KeyT":
            cameraCords = cameraCords.map(function(num,idx){return num - axis[2][idx]});
            break;
        case "KeyQ":
            camera_angles[1] -=1;
            break;
        case "KeyE":
            camera_angles[1] +=1;
            break;
        case "KeyR":
            camera_angles[0] +=1;
            break;
        case "KeyF":
            camera_angles[0] -=1;
            break;
    }

}
*/

// The four "front" vertices
const vAf = new vertice (-20, 50, 10)
const vBf = new vertice (-20,  50,0 )
const vCf = new vertice (-10,  50,0)
const vDf = new vertice (-10,  50,10)

// The four "back" vertices
const vAb = new vertice (-20, 60,10)
const vBb = new vertice (-20, 60,0 )
const vCb = new vertice (-10, 60,0 )
const vDb = new vertice (-10, 60,10)


const cubo = new Cube(vAf,vBf,vCf,vDf,vAb,vBb,vCb,vDb,"white");
queue.push(cubo);

resize()

window.addEventListener('resize',resize)
//window.addEventListener("keydown",(e)=>{movement(e);refresh();console.log(camera_angles)})

cubo.draw()
