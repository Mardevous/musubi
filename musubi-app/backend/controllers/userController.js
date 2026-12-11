export async function getProfile(req, res) {

    const user = req.user;

    return res.status(200).json({

        message: "Profil récupéré avec succès",

        user: {

            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            avatar: user.avatar,
            isVerified: user.isVerified

        }

    });

}