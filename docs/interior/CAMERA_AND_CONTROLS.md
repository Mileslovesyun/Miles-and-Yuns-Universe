# Stage 3 · Camera and navigation

## The continuous walk

Keep the same perspective camera throughout. Start in Central Square facing the tree, take its east side and turn north into the lantern road. The existing walking path crosses the overlook, stone bridge, pond and two terrace flights. Hand off the guided route on the porch axis at world (30, 26.65, −232.4). The garden shortcut starts there facing the grounds. Drag left to face the entrance.

|Leg|Orientation and clearance check|
|---|---|
|Porch to entrance hall|Look north along X 30. Use the entrance control on the porch side. Walk between the inward-opening leaves. Confirm the visible hall persists with the doors closed inside.|
|Entrance to ground rooms|Walk east through the lateral openings to the living and dining rooms. Turn north for the hearth lounge, sitting bay and the three rear exits. Return through the kitchen and east wing to the garden.|
|Conservatory|Turn south at local X 14.76, cross the two shallow rises, then pass the palm on its south side. Check the real east-wing opening in both directions.|
|Grand staircase|From the west landing walk east on the first run, turn north across the half landing, then west. Do not rotate the camera automatically at the turn.|
|Private level|Follow the west crossing to the dressing room, bath and bedroom. Look north from the upper crossing into the Memory Gallery, with the private chamber beyond. Continue to the eastern lounge.|
|Upper levels|Repeat the return stair. Take the short stair down into the Christmas room wing for the library and study. From the high core, face north toward the enclosed ridge stair. Follow the attic passage back along the same floor.|
|West tower|Follow the curved walking line around the spindle. At the last arc, look down past the end guard before reversing.|
|East tower|Use the hatch below the deck. Traverse the west gap in the guard and look back into the opening before returning. Keep the camera under the actual glass dome.|
|Balconies|B15, B18, B19, B20, B25 and B27 have return routes. Stay inside the guarded edge. Return through the same opening before closing on a shallow deck.|
|Return|Leave through D051, close from the porch and retrace the existing path to the square. No camera reassignment at a threshold.|

## Controller

The vertical field of view is 60°, near plane 0.08 m and standing eye 1.65 m. The navigation point follows the true tread. Camera elevation follows it with a 55 ms exponential response, bounded to 150 mm below and 90 mm above standing eye. At 60 Hz the descending offset after damping is at most 67 mm. Reduced motion snaps to the supporting elevation. Collision and door operation always use the exact supporting height. A view change resets the height history.

Use WASD, the arrow keys, drag and E on desktop. On touch, hold the pad with one finger and drag the view with another. Only one pointer owns the look gesture. Release it on cancellation, loss of capture or blur. Use the visible door action to open and close. Future furniture and object checks depend on Stage 8 placement.

## Verification

The route test in tests/visitor.test.ts uses a single camera from the square, through all graph destinations and back. It measures movement under 60 Hz simulation. The test is independent of GPU frame rate. Browser captures exercise the entrance path separately. Dynamic interior geometry is opt-in via `?interior`. Stage 2 remains recoverable at `574c7a4`.

Physical devices, future furnishing clearance and final lighting are outside this initial input check. See PROGRESS.md for review state.

## Stage 8 · Furniture and room controls

Open `/?interior&castle&walk=garden` to walk from the terrace. Approach the main doors and use E or the labelled on-screen action. The same control operates lights beneath the nine pendants and inspects the west and east frame stands and the sealed letters in the Memory Room. Door controls have priority. Each light control operates one of three floor circuits. Fireplace inserts remain independent. Memory objects hold no personal content yet. Close the inspection with the return button or Escape.

Furniture collisions use the rotated footprint plus a 35 cm rounded clearance. Rugs allow passage. The automated route suite includes the furniture. Rendering stills use separate diagnostic cameras and do not certify device performance.
