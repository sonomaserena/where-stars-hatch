// Builds the game two ways (D-034). By default, into ONE self-contained page, dist/index.html, for the private
// test page: on iPhone the private host cannot serve a page's separate files, so the game code and the doll
// travel inside it. With --host, into dist-host/ for the private Cloudflare deployment: the same page, with the
// code and each packed asset as its own file (named by its content, so a new build never serves a stale one),
// and no page-size ceiling. Add --players for a build that isn't for testing: it keeps the test room shut.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { filesFor } from './src/core/you.js';
import { ALL_FILES, assetOf } from './src/look/textileRegistry.js';

const HOSTED = process.argv.includes('--host');
// the sculpted hatchling (D-016), kept byte for byte as it arrived; the game paints its felt in code
// the birthplace list (tools/build-places.mjs, GeoNames CC BY 4.0), searched on the device
const PLACES = { dir: new URL('../assets/places/', import.meta.url).pathname, file: 'places.bin' };
// the four sculpted hatchling families (D-016, D-024), each checked against its recorded SHA-256
const HATCHLINGS = { dir: new URL('../assets/hatchlings/', import.meta.url).pathname, files: {
  bunny: '19f968f63713cacd2f221c602de6ed4bf1fa2533a814e20cede5710c720c1f6f', fox: 'ebbf0fbcca82a2f885ac5e77b81f80fe72ec3931386e6fb9b8ee036fd65e0c08',
  bear: '060b7bd81dfd4d87b7af1cd445ab7a36eef006d838f39419cd79709bccd94911', axolotl: '04d62cd0797609fe879ba19586d70253ad9054b35a58873c2855f2704cbd8a5d' } };
// the budlings made so far (D-036): built in Blender from each family's hatchling (assets/budlings/<family>/)
const BUDLINGS = { dir: new URL('../assets/budlings/', import.meta.url).pathname, files: {
  ...(HOSTED ? { bear: '463c864ba2c68dc51cffaabb9709d3bb6876798b95f80b8f01c2eeab9096d28a',
    axolotl: 'a5d978b1937c5c8f61f6e643bfd7a947094eb1b13ef86c7ba35a92529a9df6ce', fox: '3f5dc627c83acf90641678d06b7ee222a814c066b23cf83d50690afaccbde48e',
    bunny: '37981368b2035f156d4c551eccc603e16392304862923363b100acaed0ca3070' } : {}) } };   // the single page has no room for them, so their Hatchlings stand in there
// recorded ambience (D-057, D-058): real field recordings prepared in the Sound Conservatory. Hosted build only:
// the private single page has no room left under its 16 MiB limit, and the game stays quiet without them.
const AUDIO = { dir: new URL('../assets/audio/', import.meta.url).pathname, files: {
  hearth: ['hearth-src036-v1.m4a', '0328cbe690c31e96a9ed9f91e57b7ccdc87a7a5700559f4ac7ec5462da3c5017'],
  clock: ['clock-src061-v2.m4a', '276bf07fd88746127b361831accc85d194b2dc02c0e609a4f236017f300e19c2'],
  // Planet's music, falling stars and mumbling astronaut (D-141), made with ElevenLabs. Fetched only when somebody looks from far away
  'far-music': ['far-music-v1.m4a', '5034927b1668b62d41cf1590ac1ed2dec61808a458a4e1b1633ae67f0b427b25'],
  'far-star-0': ['far-star-0-v1.m4a', '6825829562159a8d0c1f148ca707762c13b59a35174b25d10ae68bec75a668ca'],
  'far-star-1': ['far-star-1-v1.m4a', '39c4e711099d1dc5dc4ff0b012adaee41ec11212441241b3aeea8d623b4dcf2f'],
  'far-mumble-0': ['far-mumble-0-v1.m4a', '2cc0a9021bbf07cd3cd7c66b8f153fe68aee1543c29d0e6dc81541d94741962f'],
  'far-mumble-1': ['far-mumble-1-v1.m4a', '8389aad5ab276044789111e58a119e54ded7b3a6f8a7692b81a056a9375459d7'],
  'far-mumble-2': ['far-mumble-2-v1.m4a', '53c4ea42fca756bda74b3e9873a0283f779d23bf891f68e85bf32fbb5b66c996'] ,
  // the kettle and the spoon through the Nest's wall (2.9), made with ElevenLabs. The Nest itself is only in the hosted game
  'nest-kettle': ['nest-kettle-v1.m4a', '82901e6bf8e06e89fa22465c99a8403144766c2de52cc857eabffd9fa5c7d70c'],
  'nest-spoon': ['nest-spoon-v1.m4a', '7401cf8e61711d8b8064a8beaaf92a41c4de2b39bdf19c275ed1a12aaf2cf86e'] } };
// the residents made so far (D-082), with the felt grain and Google's Draco unpacker they share. The single page includes the player and all the hair.
const RESIDENTS = { dir: new URL('../assets/residents/', import.meta.url).pathname, files: {
  // Mrs. Birdsong's second body (D-103). Her first one's files stay in the folder and no longer ship
  'mrs-birdsong-r02': ['light/mrs-birdsong-r02.glb', '9a50daf2aadf6c9af0eebe19ff9020ed91328ad76f6b2576a9622bafc056127c'], 'mrs-birdsong-r02-shade': ['light/mrs-birdsong-r02-shade.bin', '632e267c78631bec7539b64df1f577aefc1324084f4b035184ab961c149c6708'],
  'mrs-birdsong-r02-skin': ['light/mrs-birdsong-r02-skin.bin', '192a2432ebeb513697dc406d574e220a254c72df07db1c0bf25e3f77965ca944'],
  'mrs-birdsong-r02-hat-autumn': ['mrs-birdsong-r02-hat-autumn.bin', '9e6c789051e5ee881d18afd86e16902769e78c4438c4635433d7f6c5a5d3b492'],
  'mrs-birdsong-r02-hat-winter': ['mrs-birdsong-r02-hat-winter.bin', 'a906387347789e8071856a33ab40a17f35dcf921916483949c696cd90d365691'],
  'mrs-birdsong-r02-hat-spring': ['mrs-birdsong-r02-hat-spring.bin', 'e32f700bfd3ec0182d81ccea7fcdc3c2a5a5880264c86727a3a151548aef490c'],
  'mrs-birdsong-r02-hat-summer': ['mrs-birdsong-r02-hat-summer.bin', '121f8e81284123151c13f69b2ec9797533ea1e89a61beebedbccc98b4e068f9e'],
  'resident-angler': ['light/angler.glb', 'ec27182f3d7185eb80c69a3c302696185bc7bbf044e958bb24418bbc9a6a37ed'], 'resident-angler-shade': ['light/angler-shade.bin', '054590943fd7b46a3ebe2d412ad5e32abc5a9e3ee4f41cb8e2d186d4831c147b'],
  'resident-angler-skin': ['light/angler-skin.bin', '468d5587995a7c477f4e1d2ab97f3a9189f22c37987e852aaeaed0401821fee1'],
  'angler-winter': ['light/angler-winter.glb', '5a46d2a549b76b820a3a5f89c2c337100a0f193ea88d0ee1f7356b51b64d74de'],
  'resident-angler-rod': ['angler-rod.glb', '35a3c106045503ce5d7598a4811b6939d76c92b71273fcc30b9947d17b6b9981'],
  'resident-gardener': ['light/gardener.glb', '412d202bc0f2b1b8409e437af93cc89800d718dda126a5af0634b3d0d3a6b6f6'], 'resident-gardener-shade': ['light/gardener-shade.bin', '98e7acefcf8432c51f158375432f0e2eea6f569c02151c72a6fcfc3c54e72963'],
  'resident-gardener-skin': ['light/gardener-skin.bin', '47b8efc7aad4c371795f299046a20376a3166a85b8945063e7a1a4c75735d2d3'],
  'resident-gardener-tools': ['gardener-tools.glb', '73de0a5640d922ed31a75b29162225fd8fb11022c9383398032449aca2d9d9d8'],
  'resident-gardener-paths': ['gardener-props.json', 'e88b5fd1a4e9f2d8c629399168b47aadbe246b0ddf5751cf31d154c2a4cc2597'],
  'resident-juniper': ['light/juniper.glb', 'dfd4cd802c6a579bb1666267467e7ee3aebd6f326457ea1cf73f898904ccb038'], 'resident-juniper-shade': ['light/juniper-shade.bin', '476b86830d4cc080b5617242591183db49c61b7fb068648f84c402e7569a0fab'],
  'resident-juniper-skin': ['light/juniper-skin.bin', '826451c4baa0a971237f8403dcbb6a3ff41b3f7b1612ceaad77de3ba301156b4'],
  'resident-juniper-twig': ['juniper-twig.glb', '35caf51ff5ba562b3ab089b933c803d0dcd5e597cb9aad6fd0854408e7631632'],
  // One body, one whole scalp and a separate piece for every style.
  'resident-player-bare': ['light/player-bare.glb', '59a3316fa63019002a2ce7bfbf6f400f532c8935b691f6113303342b4693fa80'], 'resident-player-bare-shade': ['light/player-bare-shade.bin', '5d68063b4e45131a4c5058a8658feaa190677313cd11895f35a536f809b2b522'],
  'player-hair-buns': ['light/player-hair-buns.glb', '578ce4315735cb8bed00f1663ba46f9ced2a9386366f584ff94bee4f6db7e2af'], 'player-hair-buns-shade': ['light/player-hair-buns-shade.bin', '31fc1ccdd5abfa6d65c7acfe6524793cb53a8493eaea8aa94c612e4b4ab6acca'],
  'player-hair-afro': ['light/player-hair-afro.glb', '938ceac3f216293ee771d3943cd98777837f337c355cfcae8ce1d6800c137361'], 'player-hair-afro-shade': ['light/player-hair-afro-shade.bin', 'e8055e499e71d78f747eb8a88d28e5f43d4f44041afb24e655437df258133b93'],
  'player-hair-puffs': ['light/player-hair-puffs.glb', '355a944a07ab043c2ce57d2634e7cb2be440bc75759f57283403b4c8fd365068'], 'player-hair-puffs-shade': ['light/player-hair-puffs-shade.bin', 'ac29598e8287af9b76864cb3e96bb5c938414962a9bc364b745e26fcc38b4bbe'],
  'player-hair-locs': ['light/player-hair-locs.glb', '457f4965397573510dc6338d8310866eb2578e2aff2f799e05fc8f711d11d541'], 'player-hair-locs-shade': ['light/player-hair-locs-shade.bin', '8280b6196bfb026c8f109ae6f3557d739583eabd4a6e28db98fc52d78cdc703a'],      // 2.18
  'player-hair-braids': ['light/player-hair-braids.glb', '246ccbcef7e185ec5779d816eeae91e6c192f839278d904d4b0c26b83fac9d2d'], 'player-hair-braids-shade': ['light/player-hair-braids-shade.bin', '0eae66563d3875d6af007478a402e79ae0a71ecc5a8edb206841e436be0960a4'],
  'player-scalp-skin': ['player-scalp-skin.bin', '060205f664a3c03d47915536c3be9794073eef71c06fa3b402b9cd53c0cad516'],      // the whole head, for all hair (D-172)
  'player-hair-cornrows': ['light/player-hair-cornrows.glb', '7eb9b8d3a923aead78f02b3ba99d3c3e8d44d4dfc0c09258e40ac6a607f031fc'], 'player-hair-cornrows-shade': ['light/player-hair-cornrows-shade.bin', '6187d4fe95b7d7af9cf603ab77add96226190e6ee92657d65853dbddf99711ac'],
  'player-outfit-star-sweater': ['light/player-outfit-star-sweater.glb', '30dbf160d79579c04b4bd2f0499ac0c1b7754e2b2b959f190d220a776ea558e2'], 'player-outfit-star-sweater-shade': ['light/player-outfit-star-sweater-shade.bin', '6dee8adfb593cec269a2e5548cea54b857c0d21bcaf430381b290db1ae17059d'],
  'player-outfit-blue-jumpsuit': ['light/player-outfit-blue-jumpsuit.glb', '8556b99b916522d88cd921c2c8a6ca0b59c08bd03ee6c9dff208a85f6fff98f4'], 'player-outfit-blue-jumpsuit-shade': ['light/player-outfit-blue-jumpsuit-shade.bin', '3160e6b01237bf9e8037b244cee0f6e5adcdf49f2f5834b298b9e0560dbeefbc'],
  'player-outfit-green-overalls': ['light/player-outfit-green-overalls.glb', 'd18f77304d325707abe2c4b7787348cf5910cc57b027bb1fe923000748f5bd02'], 'player-outfit-green-overalls-shade': ['light/player-outfit-green-overalls-shade.bin', '13c48cd55f417fe22bd0b9bb372c65159e70ff4adea3ae7d81e6d4c9e37e39ac'],
  'player-outfit-golden-pinafore-shade': ['light/player-outfit-golden-pinafore-shade.bin', 'e0a7d8539c942603452a6fb9fa091f077151ba0750fb154be9c59dce7ac869ad'],
  'player-outfit-golden-pinafore-skin': ['light/player-outfit-golden-pinafore-skin.bin', 'd239bddcbffca0beddb50389e7dc2c4eb2b510bb391c49c70ff6b792f303a4a3'],
  'player-outfit-embroidered-cardigan': ['light/player-outfit-embroidered-cardigan.glb', '8553e57bb5e947eb5ebf45872a57d8c51adac9712795b431d97187e865267ab2'],
  'player-outfit-embroidered-cardigan-shade': ['light/player-outfit-embroidered-cardigan-shade.bin', '71359e8b3ffa8f6650da407a21ec2303caabd20fea79664039ecd861724a0c79'],
  'player-outfit-embroidered-cardigan-skin': ['light/player-outfit-embroidered-cardigan-skin.bin', 'f6efdf1fcf7e7a0c35bb4f7439db84ae3ba3482f12e97b823da94e12b32e595d'],
  'player-outfit-golden-pinafore': ['light/player-outfit-golden-pinafore.glb', '8a729777f4244469562196793e25213e50dd5e50f8d0668374f061671e7fe9e6'],
  'player-outfit-star-hoodie': ['light/player-outfit-star-hoodie.glb', '295840c49f60443c6543289dab6bbfd12ccc816cad8a42f1f39b1722a3a9423a'], 'player-outfit-star-hoodie-shade': ['light/player-outfit-star-hoodie-shade.bin', 'd50ba0ac7e1a1929783ca81cc3a336b60feeece69ec2a8e574d0504560a837c5'],
  'player-hair-crop': ['light/player-hair-crop.glb', '762fdcd3a62315a23af7a98ba764f86a0a145a76ca902ee2a577dc21de4956f0'], 'player-hair-crop-shade': ['light/player-hair-crop-shade.bin', 'ae062991b361fa773497e23883369e35db31f507ce4b8c3c7a6d5ba755dd92d4'],
  'player-hair-fade': ['light/player-hair-fade.glb', '21feb47ff35920a407c2ac838f85b01e8c3646a40fe06f2ef8b2834f10bcd475'], 'player-hair-fade-shade': ['light/player-hair-fade-shade.bin', 'dcf4e6f977105a14fbde111ffafb4827890977cdbf773a1c91c4b0527dfe008e'],
  'player-hair-shaved': ['light/player-hair-shaved.glb', '0c14476a343b350db6237beb4e6b24735e775ccd90ca54aa43dbb1600547ffd8'], 'player-hair-shaved-shade': ['light/player-hair-shaved-shade.bin', '1f24c174b9579f061b22cdc01977ea092fec08329c8162a9d042af54ed8104e7'],
  'player-hair-curls': ['light/player-hair-curls.glb', '58ee7120fa2d8ff35ccf8545f567a74274a00327fbfab36c4bcbd12e0582e288'],
  'player-hair-curls-shade': ['light/player-hair-curls-shade.bin', '4e2de61c62bdb82ec3d17ef39d8f4f7a16df85585f0fd4e2ddbf09f5f5a419c3'],
  'player-hair-waves': ['light/player-hair-waves.glb', '8fc72e0755265a42ae5aa118899487cd1f9229c5cdc440d10f336cc98b489940'],
  'player-hair-waves-shade': ['light/player-hair-waves-shade.bin', 'fa656a0d1182f74da08280752fb21484de2924becca00d862642fd50552ca595'],
  'player-hair-straight': ['light/player-hair-straight.glb', 'e42491b99120e81d514190b01763ddebb9169eaa161d71621ac16ffb59365092'],
  'player-hair-straight-shade': ['light/player-hair-straight-shade.bin', '75ad1ce6d5134d8c6ba22c3bfa2356be839923386ad0b279382f9884d8cd5364'],
  'player-hair-bob': ['light/player-hair-bob.glb', 'd80bdee54b88a0359f311be93a54b2fc4f6fe56ab9c0425aedb8cf03288d5c39'],
  'player-hair-bob-shade': ['light/player-hair-bob-shade.bin', '885bedb764de819f0555c87cf3543a0fcf530bd3cf210c0ee33da0cbcfc065df'],
  'resident-button': ['button.glb', 'de7e0d14828e75b1cf91df06916e29f6b045174917d3e8def9ee407df2a91647'],
  'pond-frog': ['pond-frog.glb', '91045281f46572843709004ef3136c1fa119824a5839d8b2b2b8fdb7a10063e5'],
  'felt-grain': ['felt-grain.webp', '769f903c5153e9e4dbc722943b787fa8185a1df7e2e65d3cf22413b65a5fb483'],
  'draco-js': ['draco/draco_decoder_gltf.js', '9927d2886d34906aec5258d091a162f3d9f59ab7e84fd6a81961987bca3c363f'],
  'draco-wasm': ['draco/draco_decoder_gltf.wasm', '39b78cec9398af525d76f7eecf336ccf829891cec9524905e55fe686499834bf'] } };
const MAPS = {
  'mat_fabric_woven_normal.jpg': 'd162cbb36e6fcf5b98b7a05c531cdd0f632b4e0438962d1159eacb995a9acdb9',
  'mat_fabric_woven_roughness.jpg': 'b096c1ca167a67ac80fa0e83a30e1159bcfa1a28bd2de182bf4d9efc3916d812',
  'mat_felt_body_normal.jpg': '50f2ea08a47cd14b6bef91c58eb75f9b02c39b79ac928449d5a0e324868b9bcd',
  'mat_felt_body_roughness.jpg': '0a8212a9fefa07d76f4fb0c65b9b30466f438bc5418bedacfb37518891d1750c',
  'mat_hair_braids_ao.jpg': 'a7a648d01ec4357395767178ad0c05addb3a898ede2a0225c8b3215d324c6f8e',
  'mat_hair_braids_normal.jpg': '9948f600ed153f4ee4d8cd5767403042134cba3fd2f00911cd6454aa77d25ed2',
  'mat_hair_braids_roughness.jpg': '23f2b3fc89891817ea4c831b3130928656005b0d5b738c4fe3279faf0f3db624',
  'mat_hair_coils_tight_ao.jpg': 'd06700df0428bd1568108412e83e6f7fd9a92fb5b752d67445a958d3a2bb873f',
  'mat_hair_coils_tight_normal.jpg': 'c1cc039f2281e69b7a61cc5db92560a3bff525d506dcfce7a6737fb9d948178b',
  'mat_hair_coils_tight_roughness.jpg': '5abd151b853a5cc21e2ee2c8e4039f0d74037404cbc54b84d6e8e9370ae4dfa2',
  'mat_hair_curls_defined_ao.jpg': '91f4a2c754f1f7d5548f37cd3c02ffae68d9f12933c4f3c7db4f70d4e43e8c31',
  'mat_hair_curls_defined_normal.jpg': 'd9d8c6ab6f424972424868b655082d693d0a5d3b3aad6692614f585104894127',
  'mat_hair_curls_defined_roughness.jpg': '4608afc8e606ad190d03bbe66ca8161963d54a6f5010ff53b238f6d617642515',
  'mat_hair_locs_twists_ao.jpg': 'c2bff7556a82969db1d9add3952a45a2e474cad9aa81d7f3d970b2defd6e0931',
  'mat_hair_locs_twists_normal.jpg': '94cebb2fe62f9ee23ed3239e90d52ad0d5f82ff91f9b6af3e857b328555ce171',
  'mat_hair_locs_twists_roughness.jpg': 'b12b581adcdff03206c10fb7e03424dd8c1319f607f6ba4980f12b88f12a6e95',
  'mat_knit_chunk_ao.jpg': 'b64c527d4a265407543f3e0bf582908fdd930f6d6d4b56779af6d96d7bcbfb7b',
  'mat_knit_chunk_normal.jpg': '5345bcd20e4e29ede2b4cd82b6e7680b6dfad699a3d54b190477453b9c570d23',
  'mat_knit_chunk_roughness.jpg': 'fe2cd076f5eef296db6fb820086aae598f17bf180a24f3ace8142c8679c6fa84',
  'mat_leather_matte_normal.jpg': 'f526fd92efc8d7f30071c02ea72ec656b486466c8bbc05fca5b1ecf499b04147',
  'mat_leather_matte_roughness.jpg': '7f976ab948bf9d1684dfa8fbd93209c325bcf844ed92f1be699159d3ce559538',
  'mat_metal_muted_normal.jpg': '32e6c487ee11b64a0168f27464e76da341daab6b3da47a19d5dc58eb8998566e',
  'mat_metal_muted_roughness.jpg': '83220efe6ae987a6c5645970c8827fc8acdcce4233ef022026aa4bb15917d8b6',
  'mat_moss_terrain_normal.jpg': '258be705dbb6720c047851099a8f03e65a9589d08069f8205486dd2b6911da82',
  'mat_moss_terrain_roughness.jpg': '0e70f34017c8a9d0c2ace219a416cd51cda1c4e69ab0c4f83e454818e2564ac6',
  'mat_plaster_clay_normal.jpg': '3b61bd85b7fc52597373dfee7ee10f64dbe03cdc9abf2a35db866b6b8eb84fc6',
  'mat_plaster_clay_roughness.jpg': 'c473eb89c1e9e9b71124153389024feda722f80462e329ecbdc8896764f9914c',
  'mat_stone_cobble_ao.jpg': '44bad0a8aaae92f3d3c5d6b627bdc8435e3c346e042a768771e9c01ac0fb96fd',
  'mat_stone_cobble_normal.jpg': '522107760489611ac339328471593e140a8bee2abf73fbe443d1444d78e2d54e',
  'mat_stone_cobble_roughness.jpg': '507d6d56f532539a18667a90dca13f6faa41c8fc1dbfe0236599891e57edfc12',
  'mat_wicker_reed_ao.jpg': '4f7957f25246e77c30f84972742b9acf00af81e5e8c190b06ab93974cd278f8e',
  'mat_wicker_reed_normal.jpg': 'aa7b84c62b537b7c7109e688e87fac78627fdc229310ba138afb54a40a53d311',
  'mat_wicker_reed_roughness.jpg': '6c108b49efd2ced377262f836a76694b15b4989642d9d8a48fd7a75eca52e149',
  'mat_wood_painted_normal.jpg': '849c26f780a7df3415a529053dabb6c8e999ecf2518203888642ba6c5ffb66cb',
  'mat_wood_painted_roughness.jpg': 'e60c926b2c04925358aa9efe901e00ce9eea1136c87498b96d4ccb9bb89cf735',
  'mat_wood_planks_ao.jpg': 'daa98392e366aabde7ad09d9fe666148e33aaac53eb6d27423e60ee007d6c910',
  'mat_wood_planks_normal.jpg': '2499e2d4ec5460d5ee9b3d49d573fc6f0c13dd91052991a952a489c878f19f3d',
  'mat_wood_planks_roughness.jpg': 'f7b22e2c04d77513b05fceddebeb3127bee6669a67fc2b48d697f11676056a30',
  'mat_yarn_braid_ao.jpg': '8aa311d7da17d431e983a707b64ec5bd66500526197894b87682965c1f6ecd79',
  'mat_yarn_braid_normal.jpg': 'd982c1751cc1020201c6e4558077fab0963fa50681170df2756e2aa756684609',
  'mat_yarn_braid_roughness.jpg': '5de6078933d27d143bcb35aedf08b953c7c15b7c528de0659adb7387e76cb7a2',
  'tex_snow_overlay_normal.jpg': 'd9a64899de7b75741f30ef8aae92e90d3713700a79408cc2ecbc8ac5ac76a407',
  'tex_snow_overlay_roughness.jpg': '5934482323c16b44a04d91f6512d37f8fa5fb4cc2a8105316883fad3a806b2f4' };
// every map in the textile library (D-111), by the names in src/look/textileRegistry.js, which the look-dev room reads too. A visit
// fetches only the ones a cloth asks for: so far, the bumps in the planet's ground (D-112). Hosted build only too
const CLOTH = { dir: new URL('../assets/textures/pbr/', import.meta.url).pathname, files: Object.fromEntries(ALL_FILES.map(f => [assetOf(f), [f, MAPS[f]]])) };
// how they're carried (2.16): tools/pack-carrying.mjs packs the movements Serena accepted and writes down what each file has to be. The single page has no Budling models, so it doesn't need the one where they're too big
const CARRYING = { dir: new URL('../assets/carrying/', import.meta.url).pathname, files: JSON.parse(readFileSync(new URL('../assets/carrying/files.json', import.meta.url))) };
// the trees and bushes, one file a season, and a visit asks for one (D-115). Baked by tools/bake-trees.mjs. Hosted build only too
const GROVE = { dir: new URL('../assets/trees/garden/', import.meta.url).pathname, files: { 'grove-spring': ['grove-spring.bin', 'ace8565166dcc715fd84d9fa75ec193b8d1d9ecba44014f27eb0cb29b3db3352'],
  'grove-summer': ['grove-summer.bin', '763306c64c627a74fcb6f0d5d6f57c41c614081b7c98bde3da71f919e2e47a69'],
  'grove-autumn': ['grove-autumn.bin', '3b3731c7288d89ac6f66b0ec8c39cc83cbc362649523e0239314dee475137c85'],
  'grove-winter': ['grove-winter.bin', '91b8da3da83dc46a35326c8ce512d95236d7f09e320137c1d01dee8af6bf585d'] } };
// the Nest (D-126), baked by tools/bake-nest.mjs,  Hosted build only too
const NEST = { dir: new URL('../assets/nest/garden/', import.meta.url).pathname, files: { nest: ['nest.bin', '8010a23c74e3ecac09f705371c867c7df3a95977f562eeeaee7412720b337cbe'], 'nest-boulder': ['boulder.glb', '5914ebdc9a378dc596a037cb155aa9c894a9d00679c4ae74f33e32580132f3e5'], 'nest-scope': ['telescope.jpg', 'a20beff25e4723bf51dbc4968bad040bca179c2ced1909463707942cb5419bbf'] } };
// the cottage (D-134), baked by tools/bake-cottage.mjs, which writes down what each file has to be, and its Starpost. Hosted build only too
const COTTAGE = { dir: new URL('../assets/cottage/garden/', import.meta.url).pathname, files: JSON.parse(readFileSync(new URL('../assets/cottage/garden/files.json', import.meta.url))) };
const STARPOST = { dir: new URL('../assets/starpost/', import.meta.url).pathname, files: { starpost: ['PRP-023-starpost-r01.glb', '12a896c1f8cd7dbb92b93290005a3664b4f154429751c64103f3a11eadf271c5'], 'starpost-paint': ['PRP-023-starpost-r01.jpg', '8034aca68c74a52a948ac2552ca9dd6a65ba3e602c9f86150c9b099a0ecbe29d'] } };
// the view from far away (D-122): everybody in it, the combed skies and the clouds, baked by tools/bake-faraway.mjs and bake-faraway-sky.cjs. Nothing
// here is asked for until somebody looks from far away, except the clouds it opens from behind. Hosted build only too
const FARAWAY = { dir: new URL('../assets/sky/garden/', import.meta.url).pathname, files: JSON.parse(readFileSync(new URL('../assets/sky/garden/files.json', import.meta.url))) };
const LIMIT = 16 * 1024 * 1024; // the private test page's limit
const FILE_LIMIT = 25 * 1024 * 1024; // Cloudflare's limit for one static file
const OUT = HOSTED ? 'dist-host' : 'dist';
const sha256 = b => createHash('sha256').update(b).digest('hex');
export const B85 = [...Array(94)].map((_, i) => String.fromCharCode(33 + i)).filter(c => !'<>&"\'`\\'.includes(c)).slice(0, 85).join('');
function b85(bytes) {
  const n = Math.ceil(bytes.length / 4), padded = Buffer.alloc(n * 4); bytes.copy(padded);
  const out = Buffer.alloc(n * 5);
  for (let i = 0; i < n; i++) { let v = padded.readUInt32BE(i * 4); for (let k = 4; k >= 0; k--) { out[i * 5 + k] = B85.charCodeAt(v % 85); v = Math.floor(v / 85); } }
  return out.toString('latin1');
}
const pack = bytes => { const z = gzipSync(bytes, { level: 9 }); return { text: b85(z), length: z.length }; };
function shuffle(bytes) {
  const m = Math.floor(bytes.length / 4), out = Buffer.alloc(bytes.length);
  for (let i = 0; i < m; i++) for (let k = 0; k < 4; k++) out[k * m + i] = bytes[i * 4 + k];
  bytes.copy(out, m * 4, m * 4);
  return out;
}
const walkFiles = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walkFiles(p) : [p]; });

// the build ID covers every source file, so a changed byte means a new ID
const sources = ['package.json', 'package-lock.json', 'build.mjs', 'index.html', ...walkFiles('src').sort(), '../assets/places/places.json'];
const digest = createHash('sha256');
for (const f of sources) digest.update(f + '\0').update(readFileSync(f));
// Keep the short calls available offline in both builds.
const calls = new URL('../assets/hearthspeech/', import.meta.url);
const hearthspeech = Object.fromEntries(JSON.parse(readFileSync(new URL('manifest.json', calls))).map(({ key, gain }) =>
  [key, { gain, data: readFileSync(new URL(key + '.mp3', calls)).toString('base64') }]));
digest.update(JSON.stringify(hearthspeech));
const id = 'game-' + digest.digest('hex').slice(0, 10);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT + '/a', { recursive: true });
const manifest = { assets: {} };
const blocks = [];
const end = id => `<i id="${id}-end" hidden></i>`;
const worker = async name => HOSTED ? (await build({ entryPoints: ['src/app/' + name + '-worker.js'], bundle: true,
  minify: true, format: 'iife', write: false, target: ['safari16'] })).outputFiles[0].text : '';
// what only the hosted game carries leaves the single page altogether, once nothing there asks for it
const fetched = { name: 'fetched', setup(b) { b.onResolve({ filter: /\/budling-(bear|axolotl|axolotl-pose|fox|fox-pose|bunny|bunny-pose)\.js$/ }, a => ({ path: join(a.resolveDir, a.path), sideEffects: false })); } };
const r = await build({ plugins: [fetched], entryPoints: ['src/app/main.js'], bundle: true, minify: true, format: 'esm', write: false,
  target: ['safari16'], legalComments: 'eof', define: { LANDSCAPE_WORKER: JSON.stringify(await worker('landscape')), FIBRES_WORKER: JSON.stringify(await worker('fibres')), HEARTHSPEECH: JSON.stringify(hearthspeech), BUILD_ID: JSON.stringify(id), HOST: JSON.stringify(HOSTED ? 'web' : 'claude'),
  TEST_ROOM: JSON.stringify(!process.argv.includes('--players')) } });
const codeBytes = Buffer.from(r.outputFiles[0].contents);
// each asset: inline as base85 text in the single page, or as its own gzip file beside the hosted page
// The offline page has a 16 MiB ceiling. Share identical images across the player body and hair, and
// restore their exact bytes before the GLB reaches the loader.
const images = new Set();
function asset(key, bytes, meta, shuffled) {
  if (!HOSTED && (key === 'resident-player-bare' || key.startsWith('player-hair-')) && meta.name.endsWith('.glb')) {
    const end = 20 + bytes.readUInt32LE(12);
    const glb = JSON.parse(bytes.subarray(20, end));
    meta.images = glb.images.map(image => {
      const view = glb.bufferViews[image.bufferView], start = end + 8 + (view.byteOffset || 0);
      const data = bytes.subarray(start, start + view.byteLength), id = 'yarn-' + sha256(data);
      if (!images.has(id)) { asset(id, data, {}, false); images.add(id); }
      data.fill(0);
      return start + ':' + id;
    }).join(',');
  }
  const z = gzipSync(shuffled ? shuffle(bytes) : bytes, { level: 9 });
  if (HOSTED) {
    if (z.length > FILE_LIMIT) throw new Error(key + ' is over the 25 MiB file limit: ' + z.length);
    const url = 'a/' + key + '.' + sha256(z).slice(0, 12) + '.gz.bin';
    writeFileSync(OUT + '/' + url, z);
    manifest.assets[key] = { url, gz: z.length, shuffled: shuffled ? 1 : 0, ...meta };
    return;
  }
  const attrs = Object.entries(meta).map(([k, v]) => ` data-${k}="${v}"`).join('');
  blocks.push(`<script type="text/plain" id="${key}"${attrs}${shuffled ? ' data-shuffled="1"' : ''} data-gz="${z.length}">${b85(z)}</script>` + end(key));
}
let codeBlock;
if (HOSTED) {
  manifest.code = 'game.' + sha256(codeBytes).slice(0, 12) + '.js';
  writeFileSync(OUT + '/' + manifest.code, codeBytes);
} else {
  const code = pack(codeBytes);
  codeBlock = `<script type="text/plain" id="code-game" data-gz="${code.length}">${code.text}</script>` + end('code-game');
}
for (const [family, sha] of Object.entries(HATCHLINGS.files)) {
  const file = 'hatchling-' + family + '-felt' + '.glb', bytes = readFileSync(HATCHLINGS.dir + file), got = sha256(bytes);
  if (got !== sha) throw new Error(file + ' does not match the recorded file: ' + got);
  asset('hatchling-' + family, bytes, { name: file, bytes: bytes.length, sha256: got }, true);
}
for (const [family, sha] of Object.entries(BUDLINGS.files)) {
  const file = 'budling-' + family + (family === 'fox' || family === 'bunny' ? '-felt' : '') + '.glb', bytes = readFileSync(BUDLINGS.dir + file), got = sha256(bytes);
  if (got !== sha) throw new Error(file + ' does not match the recorded file: ' + got);
  asset('budling-' + family, bytes, { name: file, bytes: bytes.length, sha256: got }, true);
}
const placesMeta = JSON.parse(readFileSync(PLACES.dir + 'places.json', 'utf8')), placesBytes = readFileSync(PLACES.dir + PLACES.file);
if (sha256(placesBytes) !== placesMeta.sha256) throw new Error('places.bin does not match places.json');
asset('places', placesBytes, { sha256: placesMeta.sha256, count: placesMeta.places }, false);
for (const [dir, key, [file, sha]] of [AUDIO, CARRYING, RESIDENTS, CLOTH, GROVE, NEST, COTTAGE, STARPOST, FARAWAY].flatMap(s => Object.entries(s.files).map(([k, f]) => [s.dir, k, f]))) {
  if (!HOSTED && !filesFor().includes(key) && key !== 'carrying-hatchlings' && !(key.startsWith('player-hair-') && file.endsWith('.glb'))) continue;
  const bytes = readFileSync(dir + file), got = sha256(bytes);
  if (got !== sha) throw new Error(file + ' does not match the recorded file: ' + got);
  asset(key, bytes, { name: file, bytes: bytes.length, sha256: got }, false);
}
// the small pictures on the dressing tray's cards (2.17), for the hosted page alone. The tray asks for them by name and does without any that aren't here
if (HOSTED) {
  const dir = 'assets/dressing/', pictures = {};
  for (const file of existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.webp')).sort() : []) {
    const bytes = readFileSync(dir + file), stem = file.slice(0, -5);
    pictures[stem] = `a/dressing-${stem}.${sha256(bytes).slice(0, 12)}.webp`;
    writeFileSync(OUT + '/' + pictures[stem], bytes);
  }
  writeFileSync(OUT + '/dressing.json', JSON.stringify(pictures));
}
if (HOSTED) codeBlock = `<script type="application/json" id="manifest">${JSON.stringify(manifest)}</script>`;
// Keep standalone CSS and loader comments in source, outside the single-page byte budget.
const template = readFileSync('index.html', 'utf8');
const page = (HOSTED ? template : template.replace(/<style>[\s\S]*?<\/style>/g, css => css.replace(/\/\*[\s\S]*?\*\//g, '')).replace(/^ *\/\/[^\n]*\n/gm, '')).replace('%B85%', () => B85).replace('<!--CODE-->', () => codeBlock).replace('<!--EMBED-->', () => blocks.join('\n'));
if (!HOSTED && Buffer.byteLength(page) > LIMIT) throw new Error('page is over the 16 MiB limit: ' + Buffer.byteLength(page));
writeFileSync(OUT + '/index.html', page);
console.log(id, HOSTED ? 'hosted' : 'single page', 'code ' + codeBytes.length + ' bytes', 'index.html ' + Buffer.byteLength(page) + ' bytes');
