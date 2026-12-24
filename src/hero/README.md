Source for the 3D board on the homepage. To rebuild from this folder:

    npm install --no-save three@0.170 esbuild
    npx esbuild hero.js --bundle --format=esm --minify --outfile=../../static/assets/js/hero.min.js
