import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import * as BABYLON from 'babylonjs';

@Component({
  selector: 'app-babyloanviewer',
  templateUrl: './babyloanviewer.component.html',
  styleUrl: './babyloanviewer.component.css',
})
export class BabyloanviewerComponent implements AfterViewInit {
  private scene!: BABYLON.Scene;
  private camera!: BABYLON.FreeCamera;
  private engine!: BABYLON.Engine;
  private upperHingePosition: BABYLON.Vector3;
  private lampPosition: BABYLON.Vector3;
  targetPositionY: number = 0;
  mainWall: any;

  wallMaterial4: any;
  wallMaterial3: any;
  wallMaterial2: any;
  wallMaterial1: any;

  // New properties for enhanced features
  private selectedMesh: BABYLON.Mesh | null = null;
  private keyStates: { [key: string]: boolean } = {};
  private furniture: { [key: string]: BABYLON.Mesh } = {};

  // Runtime position management
  selectedFurnitureKey: string | null = null;
  currentPosition = { x: 0, y: 0, z: 0 };
  private furnitureGroups: {
    [key: string]: {
      meshes: BABYLON.Mesh[];
      originalPositions: BABYLON.Vector3[];
    };
  } = {};
  private originalFurniturePositions: { [key: string]: BABYLON.Vector3 } = {};

  constructor() {
    ((this.upperHingePosition = new BABYLON.Vector3(0, 3.5, 5)),
      (this.lampPosition = new BABYLON.Vector3(0, 3, 5))); // Adjust this position based on your scene
  }
  @ViewChild('babylonCanvas', { static: true })
  babylonCanvas!: ElementRef<HTMLCanvasElement>;

  ngAfterViewInit(): void {
    this.createScene();
  }

  createScene = () => {
    const canvas = document.getElementById('renderCanvas') as HTMLCanvasElement;
    const engine = new BABYLON.Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
    });
    const scene = new BABYLON.Scene(engine);

    // Enable physics
    try {
      scene.enablePhysics(
        new BABYLON.Vector3(0, -9.81, 0),
        new BABYLON.CannonJSPlugin(),
      );
    } catch (e) {
      console.log('Physics engine not available, continuing without it');
    }

    // Store scene and engine
    this.scene = scene;
    this.engine = engine;

    // Camera with improved controls
    const camera = new BABYLON.FreeCamera(
      'camera1',
      new BABYLON.Vector3(0, 5, -15),
      scene,
    );
    camera.setTarget(new BABYLON.Vector3(0, 2.5, 0));
    camera.attachControl(canvas, true);
    camera.inertia = 0.7;
    camera.speed = 0.15;
    camera.angularSensibility = 1000;
    this.camera = camera;

    // Advanced Lighting
    const light1 = new BABYLON.HemisphericLight(
      'light1',
      new BABYLON.Vector3(0, 1, 0),
      scene,
    );
    light1.intensity = 0.5;
    light1.specular = new BABYLON.Color3(0.2, 0.2, 0.2);

    // Point light
    const pointLight = new BABYLON.PointLight(
      'pointLight',
      new BABYLON.Vector3(0, 6, 0),
      scene,
    );
    pointLight.intensity = 0.7;
    pointLight.range = 40;

    // Spotlight
    const spotLight = new BABYLON.SpotLight(
      'spotLight',
      new BABYLON.Vector3(-4, 5, 5),
      new BABYLON.Vector3(0.5, -1, 0),
      Math.PI / 2.5,
      2,
      scene,
    );
    spotLight.intensity = 0.9;
    spotLight.range = 25;

    // Shadow generator
    const shadowGenerator = new BABYLON.ShadowGenerator(2048, spotLight);
    shadowGenerator.useBlurExponentialShadowMap = true;
    shadowGenerator.blurKernel = 32;

    // Materials with enhanced properties
    this.wallMaterial1 = new BABYLON.StandardMaterial('wallMat1', scene);
    this.wallMaterial1.diffuseTexture = new BABYLON.Texture(
      'https://www.babylonjs-playground.com/textures/floor.png',
      scene,
    );
    this.wallMaterial1.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    this.wallMaterial2 = new BABYLON.StandardMaterial('wallMat2', scene);
    this.wallMaterial2.diffuseTexture = new BABYLON.Texture(
      'https://www.babylonjs-playground.com/textures/albedo.png',
      scene,
    );

    this.wallMaterial3 = new BABYLON.StandardMaterial('wallMat3', scene);
    this.wallMaterial3.diffuseTexture = new BABYLON.Texture(
      'https://www.babylonjs-playground.com/textures/crate.png',
      scene,
    );

    this.wallMaterial4 = new BABYLON.StandardMaterial('wallMat4', scene);
    this.wallMaterial4.diffuseTexture = new BABYLON.Texture(
      'https://www.babylonjs-playground.com/textures/grass.png',
      scene,
    );

    // Create walls
    const createWall = (
      name: string,
      width: number,
      height: number,
      position: BABYLON.Vector3,
      rotation: BABYLON.Vector3,
    ): BABYLON.Mesh => {
      const wall = BABYLON.MeshBuilder.CreatePlane(
        name,
        { width, height },
        scene,
      );
      wall.position = position;
      wall.rotation = rotation;
      wall.material = this.wallMaterial1;
      wall.receiveShadows = true;
      return wall;
    };

    this.mainWall = createWall(
      'wall1',
      12,
      6,
      new BABYLON.Vector3(0, 3, 6),
      new BABYLON.Vector3(0, 0, 0),
    );

    createWall(
      'wall2',
      12,
      6,
      new BABYLON.Vector3(-6, 3, 0),
      new BABYLON.Vector3(0, Math.PI / 2, 0),
    );
    createWall(
      'wall3',
      12,
      6,
      new BABYLON.Vector3(0, 3, -6),
      new BABYLON.Vector3(0, Math.PI, 0),
    );
    createWall(
      'wall4',
      12,
      6,
      new BABYLON.Vector3(6, 3, 0),
      new BABYLON.Vector3(0, -Math.PI / 2, 0),
    );

    // Ceiling
    const ceiling = BABYLON.MeshBuilder.CreatePlane(
      'ceiling',
      { width: 12, height: 12 },
      scene,
    );
    ceiling.position = new BABYLON.Vector3(0, 6, 0);
    ceiling.rotation = new BABYLON.Vector3(Math.PI / 2, 0, 0);
    const ceilingMaterial = new BABYLON.StandardMaterial('ceilingMat', scene);
    ceilingMaterial.diffuseColor = new BABYLON.Color3(0.9, 0.9, 0.9);
    ceiling.material = ceilingMaterial;

    // Floor with enhanced material
    const floorMaterial = new BABYLON.StandardMaterial('floorMat', scene);
    floorMaterial.diffuseTexture = new BABYLON.Texture(
      'https://www.babylonjs-playground.com/textures/wood.jpg',
      scene,
    );
    floorMaterial.specularColor = new BABYLON.Color3(0.3, 0.3, 0.3);

    const floor = BABYLON.MeshBuilder.CreateGround(
      'floor',
      { width: 12, height: 12 },
      scene,
    );
    floor.material = floorMaterial;
    floor.receiveShadows = true;

    // Window with transparency
    const windowMaterial = new BABYLON.StandardMaterial('windowMat', scene);
    windowMaterial.diffuseColor = new BABYLON.Color3(0.6, 0.8, 1);
    windowMaterial.alpha = 0.4;

    const window = BABYLON.MeshBuilder.CreatePlane(
      'window',
      { width: 3, height: 3 },
      scene,
    );
    window.position = new BABYLON.Vector3(0, 3, 5.99);
    window.material = windowMaterial;

    // Picture frame hangers
    const hangerMaterial = new BABYLON.StandardMaterial('hangerMat', scene);
    hangerMaterial.diffuseColor = new BABYLON.Color3(0.8, 0.8, 0.8);

    const hangerPositions = [
      new BABYLON.Vector3(-2.4, 4, 5.89),
      new BABYLON.Vector3(-2.4, 1.7, 5.89),
      new BABYLON.Vector3(2.4, 1.7, 5.89),
      new BABYLON.Vector3(2.4, 4, 5.89),
      new BABYLON.Vector3(0.2, 3, 5.89),
    ];

    hangerPositions.forEach((pos, index) => {
      const hanger = BABYLON.MeshBuilder.CreateCylinder(
        `hanger${index}`,
        { diameter: 0.1, height: 0.3 },
        scene,
      );
      hanger.position = pos;
      hanger.material = hangerMaterial;
      hanger.receiveShadows = true;
      shadowGenerator.addShadowCaster(hanger);
    });

    // Picture Frame
    const pictureMaterial = new BABYLON.StandardMaterial('pictureMat', scene);
    pictureMaterial.diffuseTexture = new BABYLON.Texture(
      'https://www.babylonjs-playground.com/textures/TropicalSunnyDay_nx.jpg',
      scene,
    );

    const pictureFrame = BABYLON.MeshBuilder.CreatePlane(
      'pictureFrame',
      { width: 5, height: 3 },
      scene,
    );
    pictureFrame.position = new BABYLON.Vector3(0, 3, 5.99);
    pictureFrame.material = pictureMaterial;
    pictureFrame.name = 'artwork';
    pictureFrame.receiveShadows = true;
    this.furniture['artwork'] = pictureFrame;

    // Picture frame bars
    const frameMaterial = new BABYLON.StandardMaterial('frameMat', scene);
    frameMaterial.diffuseColor = new BABYLON.Color3(0.2, 0.1, 0.05);

    const frameBars = [
      { width: 0.25, height: 3, pos: new BABYLON.Vector3(-2.4, 3, 5.98) },
      { width: 0.25, height: 3, pos: new BABYLON.Vector3(2.4, 3, 5.98) },
      { width: 5, height: 0.25, pos: new BABYLON.Vector3(0, 4.25, 5.98) },
      { width: 5, height: 0.25, pos: new BABYLON.Vector3(0, 1.6, 5.98) },
    ];

    frameBars.forEach((bar, index) => {
      const frameBar = BABYLON.MeshBuilder.CreatePlane(
        `framebar${index}`,
        { width: bar.width, height: bar.height },
        scene,
      );
      frameBar.position = bar.pos;
      frameBar.material = frameMaterial;
      frameBar.receiveShadows = true;
    });

    // SOFA
    this.createSofa(scene, shadowGenerator);

    // COFFEE TABLE
    this.createCoffeeTable(scene, shadowGenerator);

    // Floor Lamp
    this.createFloorLamp(scene, shadowGenerator);

    // Cabinet
    const cabinet = BABYLON.MeshBuilder.CreateBox(
      'cabinet',
      { height: 1.5, width: 5, depth: 0.3 },
      scene,
    );
    cabinet.position = new BABYLON.Vector3(0, 5.2, 5);
    const cabinetMaterial = new BABYLON.StandardMaterial('cabinetMat', scene);
    cabinetMaterial.diffuseColor = new BABYLON.Color3(0.4, 0.2, 0.1);
    cabinetMaterial.specularColor = new BABYLON.Color3(0.3, 0.3, 0.3);
    cabinet.material = cabinetMaterial;
    cabinet.receiveShadows = true;
    cabinet.name = 'cabinet';
    this.furniture['cabinet'] = cabinet;
    shadowGenerator.addShadowCaster(cabinet);

    // Plant
    const plantPot = BABYLON.MeshBuilder.CreateCylinder(
      'plantPot',
      { diameter: 0.5, height: 0.5 },
      scene,
    );
    plantPot.position = new BABYLON.Vector3(4, 0.25, 5);
    const plantPotMaterial = new BABYLON.StandardMaterial('plantPotMat', scene);
    plantPotMaterial.diffuseColor = new BABYLON.Color3(0.8, 0.6, 0.4);
    plantPot.material = plantPotMaterial;
    plantPot.receiveShadows = true;
    shadowGenerator.addShadowCaster(plantPot);

    const plantLeaves = BABYLON.MeshBuilder.CreateSphere(
      'plantLeaves',
      { diameter: 1, segments: 32 },
      scene,
    );
    const plantLeavesMaterial = new BABYLON.StandardMaterial(
      'plantLeavesMat',
      scene,
    );
    plantLeavesMaterial.diffuseColor = new BABYLON.Color3(0.2, 0.8, 0.2);
    plantLeaves.material = plantLeavesMaterial;
    plantLeaves.position = new BABYLON.Vector3(4, 1, 5);
    plantLeaves.receiveShadows = true;
    plantLeaves.name = 'plant';
    this.furniture['plant'] = plantLeaves;
    shadowGenerator.addShadowCaster(plantLeaves);

    // SHELVES
    this.createShelves(scene, shadowGenerator);

    // DESK
    this.createDesk(scene, shadowGenerator);

    // BOOKCASE
    this.createBookcase(scene, shadowGenerator);

    // Render loop
    let lastTime = Date.now();
    engine.runRenderLoop(() => {
      const currentTime = Date.now();
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      scene.render();
    });

    // Setup controls
    this.setupKeyboardControls();
    this.setupMouseControls(canvas, scene);

    // Window resize
    globalThis.addEventListener('resize', () => {
      engine.resize();
    });

    console.log('✓ BabylonJS Enhanced Scene Loaded!');
    console.log(
      'Features: Click furniture, press number keys, mouse controls, shadows & lighting',
    );
  };

  private createSofa(
    scene: BABYLON.Scene,
    shadowGenerator: BABYLON.ShadowGenerator,
  ) {
    const sofaMaterial = new BABYLON.StandardMaterial('sofaMat', scene);
    sofaMaterial.diffuseColor = new BABYLON.Color3(0.6, 0.4, 0.2);
    sofaMaterial.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    const sofaBody = BABYLON.MeshBuilder.CreateBox(
      'sofaBody',
      { width: 3, height: 1, depth: 1 },
      scene,
    );
    sofaBody.position = new BABYLON.Vector3(-2, 0.5, 3);
    sofaBody.material = sofaMaterial;
    sofaBody.receiveShadows = true;
    sofaBody.name = 'sofa';
    this.furniture['sofa'] = sofaBody;
    this.originalFurniturePositions['sofa'] = sofaBody.position.clone();
    shadowGenerator.addShadowCaster(sofaBody);

    const backRest = BABYLON.MeshBuilder.CreateBox(
      'backRest',
      { width: 3, height: 1.2, depth: 0.3 },
      scene,
    );
    backRest.position = new BABYLON.Vector3(-2, 1.1, 2.7);
    backRest.material = sofaMaterial;
    backRest.receiveShadows = true;
    shadowGenerator.addShadowCaster(backRest);

    const armrestMaterial = new BABYLON.StandardMaterial('armrestMat', scene);
    armrestMaterial.diffuseColor = new BABYLON.Color3(0.5, 0.3, 0.1);

    const armrests: BABYLON.Mesh[] = [];
    [-3.35, -0.65].forEach((posX, i) => {
      const armrest = BABYLON.MeshBuilder.CreateBox(
        `armrest${i}`,
        { width: 0.3, height: 0.8, depth: 1 },
        scene,
      );
      armrest.position = new BABYLON.Vector3(posX, 0.5, 3);
      armrest.material = armrestMaterial;
      armrest.receiveShadows = true;
      shadowGenerator.addShadowCaster(armrest);
      armrests.push(armrest);
    });

    this.furnitureGroups['sofa'] = {
      meshes: [sofaBody, backRest, ...armrests],
      originalPositions: [
        new BABYLON.Vector3(-2, 0.5, 3),
        new BABYLON.Vector3(-2, 1.1, 2.7),
        new BABYLON.Vector3(-3.35, 0.5, 3),
        new BABYLON.Vector3(-0.65, 0.5, 3),
      ],
    };
  }

  private createCoffeeTable(
    scene: BABYLON.Scene,
    shadowGenerator: BABYLON.ShadowGenerator,
  ) {
    const tableMaterial = new BABYLON.StandardMaterial('tableMat', scene);
    tableMaterial.diffuseColor = new BABYLON.Color3(0.4, 0.2, 0.1);
    tableMaterial.specularColor = new BABYLON.Color3(0.3, 0.3, 0.3);

    const tableTop = BABYLON.MeshBuilder.CreateBox(
      'tableTop',
      { width: 2, height: 0.1, depth: 1 },
      scene,
    );
    // Central table position
    // Placed in front of the sofa
    tableTop.position = new BABYLON.Vector3(0, 0.5, 0);
    tableTop.material = tableMaterial;
    tableTop.receiveShadows = true;
    tableTop.name = 'table';
    this.furniture['table'] = tableTop;
    shadowGenerator.addShadowCaster(tableTop);

    // Legs should be positioned relative to the tabletop center (not absolute Z values)
    const legOffsets = [
      { x: -0.8, z: -0.4 },
      { x: -0.8, z: 0.4 },
      { x: 0.8, z: -0.4 },
      { x: 0.8, z: 0.4 },
    ];

    const legs: BABYLON.Mesh[] = [];
    const legOriginalPositions: BABYLON.Vector3[] = [];

    legOffsets.forEach((off, i) => {
      const leg = BABYLON.MeshBuilder.CreateCylinder(
        `tableLeg${i}`,
        { diameter: 0.1, height: 0.5 },
        scene,
      );
      const legPos = new BABYLON.Vector3(
        tableTop.position.x + off.x,
        0.25,
        tableTop.position.z + off.z,
      );
      leg.position = legPos;
      leg.material = tableMaterial;
      leg.receiveShadows = true;
      shadowGenerator.addShadowCaster(leg);
      legs.push(leg);
      legOriginalPositions.push(legPos.clone());
    });

    // Store original positions for resetting and grouped transforms
    this.furnitureGroups['table'] = {
      meshes: [tableTop, ...legs],
      originalPositions: [tableTop.position.clone(), ...legOriginalPositions],
    };
    this.originalFurniturePositions['table'] = tableTop.position.clone();
  }

  private createFloorLamp(
    scene: BABYLON.Scene,
    shadowGenerator: BABYLON.ShadowGenerator,
  ) {
    const lampMaterial = new BABYLON.StandardMaterial('lampMat', scene);
    lampMaterial.diffuseColor = new BABYLON.Color3(0.3, 0.3, 0.3);

    const lampBase = BABYLON.MeshBuilder.CreateCylinder(
      'lampBase',
      { diameter: 0.3, height: 0.5 },
      scene,
    );
    lampBase.position = new BABYLON.Vector3(-3, 0.25, 5);
    lampBase.material = lampMaterial;
    lampBase.receiveShadows = true;
    lampBase.name = 'lamp';
    this.furniture['lamp'] = lampBase;
    shadowGenerator.addShadowCaster(lampBase);

    const lampStand = BABYLON.MeshBuilder.CreateCylinder(
      'lampStand',
      { diameter: 0.1, height: 3 },
      scene,
    );
    lampStand.position = new BABYLON.Vector3(-3, 2, 5);
    lampStand.material = lampMaterial;
    lampStand.receiveShadows = true;
    shadowGenerator.addShadowCaster(lampStand);

    const lampShade = BABYLON.MeshBuilder.CreateCylinder(
      'lampShade',
      { diameter: 1, height: 0.7 },
      scene,
    );
    lampShade.position = new BABYLON.Vector3(-3, 3.5, 5);
    const shadeMaterial = new BABYLON.StandardMaterial('shadeMat', scene);
    shadeMaterial.diffuseColor = new BABYLON.Color3(1, 1, 0.8);
    shadeMaterial.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.1);
    lampShade.material = shadeMaterial;
    lampShade.receiveShadows = true;
    shadowGenerator.addShadowCaster(lampShade);
  }

  private createShelves(
    scene: BABYLON.Scene,
    shadowGenerator: BABYLON.ShadowGenerator,
  ) {
    const shelfMaterial = new BABYLON.StandardMaterial('shelfMat', scene);
    shelfMaterial.diffuseColor = new BABYLON.Color3(0.5, 0.3, 0.1);

    for (let i = 0; i < 3; i++) {
      const shelf = BABYLON.MeshBuilder.CreateBox(
        `shelf${i}`,
        { width: 2, height: 0.15, depth: 0.5 },
        scene,
      );
      shelf.position = new BABYLON.Vector3(4, 1.5 + i * 1, -5);
      shelf.material = shelfMaterial;
      shelf.receiveShadows = true;
      shadowGenerator.addShadowCaster(shelf);

      for (let j = 0; j < 2; j++) {
        const book = BABYLON.MeshBuilder.CreateBox(
          `book_${i}_${j}`,
          { width: 0.2, height: 0.3, depth: 0.15 },
          scene,
        );
        book.position = new BABYLON.Vector3(3.2 + j * 0.5, 1.6 + i * 1, -5);
        const bookMaterial = new BABYLON.StandardMaterial(
          `bookMat_${i}_${j}`,
          scene,
        );
        bookMaterial.diffuseColor = new BABYLON.Color3(
          Math.random() * 0.5 + 0.3,
          Math.random() * 0.5 + 0.3,
          Math.random() * 0.5 + 0.3,
        );
        book.material = bookMaterial;
        book.receiveShadows = true;
        shadowGenerator.addShadowCaster(book);
      }
    }

    const shelfBack = BABYLON.MeshBuilder.CreateBox(
      'shelfBack',
      { width: 2, height: 3.5, depth: 0.1 },
      scene,
    );
    shelfBack.position = new BABYLON.Vector3(4, 2.5, -4.8);
    shelfBack.material = shelfMaterial;
    shelfBack.receiveShadows = true;
    shadowGenerator.addShadowCaster(shelfBack);
    this.furniture['shelves'] = shelfBack;
  }

  private createDesk(
    scene: BABYLON.Scene,
    shadowGenerator: BABYLON.ShadowGenerator,
  ) {
    const deskMaterial = new BABYLON.StandardMaterial('deskMat', scene);
    deskMaterial.diffuseColor = new BABYLON.Color3(0.4, 0.25, 0.1);

    const deskTop = BABYLON.MeshBuilder.CreateBox(
      'deskTop',
      { width: 3, height: 0.15, depth: 1.5 },
      scene,
    );
    deskTop.position = new BABYLON.Vector3(-4, 1, -4);
    deskTop.material = deskMaterial;
    deskTop.receiveShadows = true;
    deskTop.name = 'desk';
    this.furniture['desk'] = deskTop;
    shadowGenerator.addShadowCaster(deskTop);

    const deskLegOffsets = [
      { x: -1.35, z: -0.6 },
      { x: -1.35, z: 0.6 },
      { x: 1.35, z: -0.6 },
      { x: 1.35, z: 0.6 },
    ];

    const deskLegs: BABYLON.Mesh[] = [];
    const deskLegOrigPos: BABYLON.Vector3[] = [];

    for (let i = 0; i < 4; i++) {
      const leg = BABYLON.MeshBuilder.CreateBox(
        `deskLeg${i}`,
        { width: 0.15, height: 1, depth: 0.15 },
        scene,
      );
      const legPos = new BABYLON.Vector3(
        deskTop.position.x + deskLegOffsets[i].x,
        0.5,
        deskTop.position.z + deskLegOffsets[i].z,
      );
      leg.position = legPos;
      leg.material = deskMaterial;
      leg.receiveShadows = true;
      shadowGenerator.addShadowCaster(leg);
      deskLegs.push(leg);
      deskLegOrigPos.push(legPos.clone());
    }

    const deskLamp = BABYLON.MeshBuilder.CreateSphere(
      'deskLamp',
      { diameter: 0.3, segments: 16 },
      scene,
    );
    deskLamp.position = new BABYLON.Vector3(
      deskTop.position.x + 0.5, 
      1.2, 
      deskTop.position.z
    );
    const deskLampMaterial = new BABYLON.StandardMaterial('deskLampMat', scene);
    deskLampMaterial.diffuseColor = new BABYLON.Color3(1, 1, 0);
    deskLampMaterial.emissiveColor = new BABYLON.Color3(0.3, 0.3, 0);
    deskLamp.material = deskLampMaterial;
    shadowGenerator.addShadowCaster(deskLamp);

    this.furnitureGroups['desk'] = {
      meshes: [deskTop, deskLamp, ...deskLegs],
      originalPositions: [deskTop.position.clone(), deskLamp.position.clone(), ...deskLegOrigPos],
    };
    this.originalFurniturePositions['desk'] = deskTop.position.clone();
  }

  private createBookcase(
    scene: BABYLON.Scene,
    shadowGenerator: BABYLON.ShadowGenerator,
  ) {
    const bookcaseMaterial = new BABYLON.StandardMaterial('bookcaseMat', scene);
    bookcaseMaterial.diffuseColor = new BABYLON.Color3(0.35, 0.2, 0.05);

    const bookcaseBody = BABYLON.MeshBuilder.CreateBox(
      'bookcaseBody',
      { width: 1.5, height: 2.5, depth: 0.5 },
      scene,
    );
    bookcaseBody.position = new BABYLON.Vector3(4, 1.25, 3);
    bookcaseBody.material = bookcaseMaterial;
    bookcaseBody.receiveShadows = true;
    bookcaseBody.name = 'bookcase';
    this.furniture['bookcase'] = bookcaseBody;
    shadowGenerator.addShadowCaster(bookcaseBody);

    for (let i = 0; i < 8; i++) {
      const book = BABYLON.MeshBuilder.CreateBox(
        `bookcaseBook${i}`,
        { width: 0.15, height: 0.25, depth: 0.4 },
        scene,
      );
      book.position = new BABYLON.Vector3(
        3.5 + (i % 3) * 0.2,
        0.8 + Math.floor(i / 3) * 0.35,
        3,
      );
      const bookMat = new BABYLON.StandardMaterial(
        `bookcaseBookMat${i}`,
        scene,
      );
      bookMat.diffuseColor = new BABYLON.Color3(
        Math.random() * 0.7 + 0.2,
        Math.random() * 0.7 + 0.2,
        Math.random() * 0.7 + 0.2,
      );
      book.material = bookMat;
      book.receiveShadows = true;
      shadowGenerator.addShadowCaster(book);
    }
  }

  private setupKeyboardControls() {
    globalThis.addEventListener('keydown', (event: any) => {
      this.keyStates[event.key.toLowerCase()] = true;
      switch (event.key) {
        case '1':
          this.animateToView('sofa');
          this.selectedFurnitureKey = 'sofa';
          this.currentPosition = {
            x: this.furniture['sofa'].position.x,
            y: this.furniture['sofa'].position.y,
            z: this.furniture['sofa'].position.z,
          };
          break;
        case '2':
          this.animateToView('table');
          this.selectedFurnitureKey = 'table';
          this.currentPosition = {
            x: this.furniture['table'].position.x,
            y: this.furniture['table'].position.y,
            z: this.furniture['table'].position.z,
          };
          break;
        case '3':
          this.animateToView('lamp');
          this.selectedFurnitureKey = 'lamp';
          this.currentPosition = {
            x: this.furniture['lamp'].position.x,
            y: this.furniture['lamp'].position.y,
            z: this.furniture['lamp'].position.z,
          };
          break;
        case '4':
          this.animateToView('artwork');
          this.selectedFurnitureKey = 'artwork';
          this.currentPosition = {
            x: this.furniture['artwork'].position.x,
            y: this.furniture['artwork'].position.y,
            z: this.furniture['artwork'].position.z,
          };
          break;
        case '5':
          this.animateToView('desk');
          this.selectedFurnitureKey = 'desk';
          this.currentPosition = {
            x: this.furniture['desk'].position.x,
            y: this.furniture['desk'].position.y,
            z: this.furniture['desk'].position.z,
          };
          break;
        case '6':
          this.animateToView('default');
          this.selectedFurnitureKey = null;
          break;
        case 'r':
        case 'R':
          this.resetScene();
          break;
      }
    });
    globalThis.addEventListener('keyup', (event: any) => {
      this.keyStates[event.key.toLowerCase()] = false;
    });
  }

  private setupMouseControls(canvas: HTMLCanvasElement, scene: BABYLON.Scene) {
    let isDragging = false;
    let previousMouseX = 0;
    let previousMouseY = 0;

    canvas.addEventListener('wheel', (event: WheelEvent) => {
      event.preventDefault();
      const zoomSpeed = 0.5;
      const direction = this.camera
        .getTarget()
        .subtract(this.camera.position)
        .normalize();
      if (event.deltaY < 0) {
        this.camera.position.addInPlace(direction.scale(zoomSpeed));
      } else {
        this.camera.position.subtractInPlace(direction.scale(zoomSpeed));
      }
    });

    canvas.addEventListener('mousedown', (event: MouseEvent) => {
      isDragging = true;
      previousMouseX = event.clientX;
      previousMouseY = event.clientY;
    });

    canvas.addEventListener('mousemove', (event: MouseEvent) => {
      if (!isDragging) return;

      const deltaX = event.clientX - previousMouseX;
      const deltaY = event.clientY - previousMouseY;
      previousMouseX = event.clientX;
      previousMouseY = event.clientY;

      const rotationSpeed = 0.01;
      const target = this.camera.getTarget();
      const position = this.camera.position.clone();
      const radius = BABYLON.Vector3.Distance(position, target);

      // Calculate spherical coordinates
      let dx = position.x - target.x;
      let dy = position.y - target.y;
      let dz = position.z - target.z;

      let theta = Math.atan2(dz, dx);
      let phi = Math.acos(dy / radius);

      // Apply rotation
      theta -= deltaX * rotationSpeed;
      phi += deltaY * rotationSpeed;

      // Clamp phi to prevent flipping
      phi = Math.max(0.1, Math.min(Math.PI - 0.1, phi));

      // Convert back to Cartesian coordinates
      const newX = target.x + radius * Math.sin(phi) * Math.cos(theta);
      const newY = target.y + radius * Math.cos(phi);
      const newZ = target.z + radius * Math.sin(phi) * Math.sin(theta);

      this.camera.position = new BABYLON.Vector3(newX, newY, newZ);
    });

    canvas.addEventListener('mouseup', () => {
      isDragging = false;
    });

    canvas.addEventListener('mouseleave', () => {
      isDragging = false;
    });

    canvas.addEventListener('click', (event: MouseEvent) => {
      const pickResult = scene.pick(scene.pointerX, scene.pointerY);
      if (pickResult.hit && pickResult.pickedMesh) {
        this.handleMeshSelection(pickResult.pickedMesh as BABYLON.Mesh);
      }
    });
  }

  private animateToView(viewName: string) {
    if (!this.camera || !this.scene) return;

    let targetPosition: BABYLON.Vector3;
    let targetLookAt: BABYLON.Vector3;

    switch (viewName) {
      case 'sofa':
        targetPosition = new BABYLON.Vector3(-4, 2, -2);
        targetLookAt = new BABYLON.Vector3(-2, 0.5, 3);
        break;
      case 'table':
        targetPosition = new BABYLON.Vector3(0, 2.5, -4);
        targetLookAt = new BABYLON.Vector3(0, 0.5, 0);
        break;
      case 'lamp':
        // Prefer the actual lamp mesh position so the camera centers correctly
        const lampMesh = this.furniture['lamp'];
        if (lampMesh) {
          const lampPos = lampMesh.position.clone();
          // Look a bit above the lamp base so the shade is visible
          targetLookAt = lampPos.add(new BABYLON.Vector3(0, 1.8, 0));
          // Position the camera slightly back and above the lamp
          targetPosition = lampPos.add(new BABYLON.Vector3(-1.6, 1.2, 0));
        } else {
          targetPosition = new BABYLON.Vector3(-5, 2, 5);
          targetLookAt = new BABYLON.Vector3(-3, 2, 5);
        }
        break;
      case 'artwork':
        targetPosition = new BABYLON.Vector3(0, 2, -6);
        targetLookAt = new BABYLON.Vector3(0, 3, 5.99);
        break;
      case 'desk':
        targetPosition = new BABYLON.Vector3(-5, 2, -5);
        targetLookAt = new BABYLON.Vector3(-4, 1, -4);
        break;
      case 'default':
        targetPosition = new BABYLON.Vector3(0, 5, -15);
        targetLookAt = new BABYLON.Vector3(0, 2.5, 0);
        break;
      default:
        return;
    }

    const frameRate = 60;
    const duration = 50;

    const animations = [
      this.createFloatAnimation(
        'position.x',
        frameRate,
        duration,
        this.camera.position.x,
        targetPosition.x,
      ),
      this.createFloatAnimation(
        'position.y',
        frameRate,
        duration,
        this.camera.position.y,
        targetPosition.y,
      ),
      this.createFloatAnimation(
        'position.z',
        frameRate,
        duration,
        this.camera.position.z,
        targetPosition.z,
      ),
      this.createVector3Animation(
        'target',
        frameRate,
        duration,
        this.camera.getTarget().clone(),
        targetLookAt,
      ),
    ];

    this.scene.beginDirectAnimation(
      this.camera,
      animations,
      0,
      duration,
      false,
    );
  }

  private createFloatAnimation(
    propertyPath: string,
    frameRate: number,
    duration: number,
    startValue: number,
    endValue: number,
  ): BABYLON.Animation {
    const animation = new BABYLON.Animation(
      `${propertyPath}Animation`,
      propertyPath,
      frameRate,
      BABYLON.Animation.ANIMATIONTYPE_FLOAT,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
    );
    animation.setKeys([
      { frame: 0, value: startValue },
      { frame: duration, value: endValue },
    ]);
    return animation;
  }

  private createVector3Animation(
    propertyPath: string,
    frameRate: number,
    duration: number,
    startValue: BABYLON.Vector3,
    endValue: BABYLON.Vector3,
  ): BABYLON.Animation {
    const animation = new BABYLON.Animation(
      `${propertyPath}Animation`,
      propertyPath,
      frameRate,
      BABYLON.Animation.ANIMATIONTYPE_VECTOR3,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
    );
    animation.setKeys([
      { frame: 0, value: startValue },
      { frame: duration, value: endValue },
    ]);
    return animation;
  }

  private handleMeshSelection(mesh: BABYLON.Mesh) {
    if (this.selectedMesh) {
      this.selectedMesh.outlineWidth = 0;
    }
    mesh.outlineWidth = 0.15;
    mesh.outlineColor = BABYLON.Color3.Yellow();
    this.selectedMesh = mesh;

    if (this.furniture[mesh.name]) {
      this.animateToView(mesh.name);
      this.selectedFurnitureKey = mesh.name;
      this.currentPosition = {
        x: this.furniture[mesh.name].position.x,
        y: this.furniture[mesh.name].position.y,
        z: this.furniture[mesh.name].position.z,
      };
    }
    console.log('✓ Selected:', mesh.name);
  }

  private resetScene() {
    if (this.selectedMesh) {
      this.selectedMesh.outlineWidth = 0;
      this.selectedMesh = null;
    }
    this.selectedFurnitureKey = null;
    this.animateToView('default');
  }

  updateFurniturePosition(axis: 'x' | 'y' | 'z', event: any) {
    const value = parseFloat(event.target.value);
    this.currentPosition[axis] = value;

    if (!this.selectedFurnitureKey) return;

    const group = this.furnitureGroups[this.selectedFurnitureKey];
    if (group) {
      // Update all meshes in the group by calculating the offset
      const originalPosition = group.originalPositions[0];
      const offset = {
        x: this.currentPosition.x - originalPosition.x,
        y: this.currentPosition.y - originalPosition.y,
        z: this.currentPosition.z - originalPosition.z,
      };

      group.meshes.forEach((mesh, index) => {
        const origPos = group.originalPositions[index];
        mesh.position = new BABYLON.Vector3(
          origPos.x + offset.x,
          origPos.y + offset.y,
          origPos.z + offset.z,
        );
      });
    } else {
      // Single mesh update
      const mesh = this.furniture[this.selectedFurnitureKey];
      if (mesh) {
        mesh.position = new BABYLON.Vector3(
          this.currentPosition.x,
          this.currentPosition.y,
          this.currentPosition.z,
        );
      }
    }
  }

  resetPositions() {
    if (!this.selectedFurnitureKey) return;

    const originalPos =
      this.originalFurniturePositions[this.selectedFurnitureKey];
    if (!originalPos) return;

    this.currentPosition = {
      x: originalPos.x,
      y: originalPos.y,
      z: originalPos.z,
    };

    const group = this.furnitureGroups[this.selectedFurnitureKey];
    if (group) {
      group.meshes.forEach((mesh, index) => {
        mesh.position = group.originalPositions[index].clone();
      });
    } else {
      const mesh = this.furniture[this.selectedFurnitureKey];
      if (mesh) {
        mesh.position = originalPos.clone();
      }
    }

    console.log('✓ Position reset for:', this.selectedFurnitureKey);
  }

  changeTexture(event: any) {
    const value = event.target.value;
    switch (value) {
      case '1':
        this.mainWall.material = this.wallMaterial1;
        break;
      case '2':
        this.mainWall.material = this.wallMaterial2;
        break;
      case '3':
        this.mainWall.material = this.wallMaterial3;
        break;
      case '4':
        this.mainWall.material = this.wallMaterial4;
        break;
      default:
        return;
    }
    console.log('✓ Texture changed to:', value);
  }
}
