import {schoolActor} from "../../middlewares/permission.middleware.js";
// import {
//   Request,
//   Response,
// } from "express";

// import service
// from "./scholarship.service.js";

// class ScholarshipController {

//   // =====================================
//   // CREATE
//   // =====================================

//   async create(
//     req: Request,
//     res: Response
//   ) {

//     try {

//       const schoolId =
//         (req as any)
//           .user
//           .schoolId;

//       const data =
//         await service.create({

//           ...req.body,

//           schoolId,
//         });

//       res.status(201).json({

//         success: true,

//         message:
//           "Scholarship created successfully",

//         data,
//       });

//     } catch (e: any) {

//       res.status(400).json({

//         success: false,

//         message:
//           e.message,
//       });
//     }
//   }

//   // =====================================
//   // GET ALL
//   // =====================================

//   async getAll(
//     req: Request,
//     res: Response
//   ) {

//     try {

//       const schoolId =
//         (req as any)
//           .user
//           .schoolId;

//       const data =
//         await service.getAll(
//           schoolId
//         );

//       res.status(200).json({

//         success: true,

//         data,
//       });

//     } catch (e: any) {

//       res.status(500).json({

//         success: false,

//         message:
//           e.message,
//       });
//     }
//   }

//   // =====================================
//   // GET ONE
//   // =====================================

//   async getOne(
//     req: Request,
//     res: Response
//   ) {

//     try {

//       const data =
//         await service.getOne(

//           Number(
//             req.params.id
//           )
//         );

//       res.status(200).json({

//         success: true,

//         data,
//       });

//     } catch (e: any) {

//       res.status(500).json({

//         success: false,

//         message:
//           e.message,
//       });
//     }
//   }

//   // =====================================
//   // UPDATE
//   // =====================================

//   async update(
//     req: Request,
//     res: Response
//   ) {

//     try {

//       const data =
//         await service.update(

//           Number(
//             req.params.id
//           ),

//           req.body
//         );

//       res.status(200).json({

//         success: true,

//         message:
//           "Scholarship updated successfully",

//         data,
//       });

//     } catch (e: any) {

//       res.status(400).json({

//         success: false,

//         message:
//           e.message,
//       });
//     }
//   }

//   // =====================================
//   // DELETE
//   // =====================================

//   async delete(
//     req: Request,
//     res: Response
//   ) {

//     try {

//       await service.delete(

//         Number(
//           req.params.id
//         )
//       );

//       res.status(200).json({

//         success: true,

//         message:
//           "Scholarship deleted successfully",
//       });

//     } catch (e: any) {

//       res.status(400).json({

//         success: false,

//         message:
//           e.message,
//       });
//     }
//   }

//   // =====================================
//   // TOGGLE
//   // =====================================

//   async toggle(
//     req: Request,
//     res: Response
//   ) {

//     try {

//       const data =
//         await service.toggle(

//           Number(
//             req.params.id
//           ),

//           req.body.isActive
//         );

//       res.status(200).json({

//         success: true,

//         message:
//           "Scholarship status updated",

//         data,
//       });

//     } catch (e: any) {

//       res.status(400).json({

//         success: false,

//         message:
//           e.message,
//       });
//     }
//   }
// }

// export default
// new ScholarshipController();


import {
  Request,
  Response,
} from "express";

import service
from "./scholarship.service.js";

class ScholarshipController {

  // =====================================================
  // CREATE
  // =====================================================

  async create(
    req: Request,
    res: Response
  ) {

    try {

      const schoolId =
        schoolActor(res).schoolId;

      const data =
        await service.create({

          ...req.body,

          schoolId,
        });

      res.status(201).json({

        success: true,

        message:
          "Scholarship created successfully",

        data,
      });

    } catch (e: any) {

      res.status(400).json({

        success: false,

        message:
          e.message,
      });
    }
  }

  // =====================================================
  // GET ALL
  // =====================================================

  async getAll(
    req: Request,
    res: Response
  ) {

    try {

      const schoolId =
        schoolActor(res).schoolId;

      const data =
        await service.getAll(
          schoolId
        );

      res.status(200).json({

        success: true,

        data,
      });

    } catch (e: any) {

      res.status(500).json({

        success: false,

        message:
          e.message,
      });
    }
  }

  // =====================================================
  // GET ONE
  // =====================================================

  async getOne(
    req: Request,
    res: Response
  ) {

    try {

      const schoolId =
        schoolActor(res).schoolId;

      const data =
        await service.getOne(

          Number(req.params.id),

          schoolId
        );

      res.status(200).json({

        success: true,

        data,
      });

    } catch (e: any) {

      res.status(404).json({

        success: false,

        message:
          e.message,
      });
    }
  }

  // =====================================================
  // UPDATE
  // =====================================================

  async update(
    req: Request,
    res: Response
  ) {

    try {

      const schoolId =
        schoolActor(res).schoolId;

      const data =
        await service.update(

          Number(req.params.id),

          schoolId,

          req.body
        );

      res.status(200).json({

        success: true,

        message:
          "Scholarship updated successfully",

        data,
      });

    } catch (e: any) {

      res.status(400).json({

        success: false,

        message:
          e.message,
      });
    }
  }

  // =====================================================
  // DELETE
  // =====================================================

  async delete(
    req: Request,
    res: Response
  ) {

    try {

      const schoolId =
        schoolActor(res).schoolId;

      await service.delete(

        Number(req.params.id),

        schoolId
      );

      res.status(200).json({

        success: true,

        message:
          "Scholarship deleted successfully",
      });

    } catch (e: any) {

      res.status(400).json({

        success: false,

        message:
          e.message,
      });
    }
  }

  // =====================================================
  // TOGGLE
  // =====================================================

  async toggle(
    req: Request,
    res: Response
  ) {

    try {

      const schoolId =
        schoolActor(res).schoolId;

      const data =
        await service.toggle(

          Number(req.params.id),

          schoolId
        );

      res.status(200).json({

        success: true,

        message:
          "Scholarship status updated",

        data,
      });

    } catch (e: any) {

      res.status(400).json({

        success: false,

        message:
          e.message,
      });
    }
  }

  // =====================================================
  // DROPDOWN
  // =====================================================

  async dropdown(
    req: Request,
    res: Response
  ) {

    try {

      const schoolId =
        schoolActor(res).schoolId;

      const data =
        await service.dropdown(
          schoolId
        );

      res.status(200).json({

        success: true,

        data,
      });

    } catch (e: any) {

      res.status(500).json({

        success: false,

        message:
          e.message,
      });
    }
  }

}

export default new ScholarshipController();