import sys, os, shutil
tree = sys.argv[1]
for root, _, files in os.walk(os.path.join(tree, 'src')):
    for fn in files:
        if fn.endswith('.orig-reader'):
            p = os.path.join(root, fn); shutil.copyfile(p, p[:-len('.orig-reader')]); os.remove(p); print('restored', p[:-len('.orig-reader')])
